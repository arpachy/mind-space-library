
import { NextResponse } from "next/server";
import { pool, ensureOrderTables } from "@/lib/db";
import { getUser } from "@/lib/auth";

// Common error response
const fail = (message, status = 400) =>
  NextResponse.json({ error: message }, { status });

// GET: Load order history for the logged-in student
export async function GET(req) {
  try {
    const user = await getUser();

    if (!user) {
      return fail("Please log in to view your orders.", 401);
    }

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId")?.trim();

    if (!studentId) {
      return fail("studentId is required.");
    }

    await ensureOrderTables();

    const { rows: orders } = await pool.query(
      `SELECT o.*,
              COALESCE(
                json_agg(
                  json_build_object(
                    'id', oi.id,
                    'bookId', oi.book_id,
                    'title', b.title,
                    'author', b.author,
                    'quantity', oi.quantity,
                    'unitPriceBdt', oi.unit_price_bdt
                  )
                ) FILTER (WHERE oi.id IS NOT NULL),
                '[]'
              ) AS items
       FROM book_orders o
       LEFT JOIN book_order_items oi ON oi.order_id = o.id
       LEFT JOIN books b ON b.id = oi.book_id
       WHERE o.student_id = $1
         AND o.user_id = $2
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [studentId, user.id]
    );

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("Load orders error:", err);
    return fail("Could not load orders. Please try again.", 500);
  }
}

// POST: Place a physical book order
export async function POST(req) {
  const user = await getUser();

  if (!user) {
    return fail("Please log in to place an order.", 401);
  }

  let client;

  try {
    await ensureOrderTables();

    const body = await req.json();

    const {
      studentId,
      department,
      phone,
      pickupNote = "",
      items = [],
    } = body;

    // Validate required information
    if (
      typeof studentId !== "string" ||
      !studentId.trim() ||
      typeof department !== "string" ||
      !department.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return fail(
        "Student ID, Department, and Phone Number are required."
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return fail("Your order bag is empty.");
    }

    if (typeof pickupNote !== "string") {
      return fail("Invalid pickup note.");
    }

    // Validate book IDs and quantities
    const sortedItems = items
      .map((item) => ({
        bookId: Number(item.bookId),
        quantity: Number(item.quantity),
      }));

    if (
      sortedItems.some(
        (item) =>
          !Number.isSafeInteger(item.bookId) ||
          item.bookId <= 0 ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0
      )
    ) {
      return fail("Invalid book selection or quantity.");
    }

    // Sort IDs to maintain a consistent locking order
    sortedItems.sort((a, b) => a.bookId - b.bookId);

    client = await pool.connect();

    await client.query("BEGIN");

    let subtotal = 0;
    let totalBooks = 0;
    const verifiedItems = [];

    // Check stock and reserve books
    for (const item of sortedItems) {
      const { rows } = await client.query(
        `SELECT id, title, physical_copies, price_bdt
         FROM books
         WHERE id = $1
         FOR UPDATE`,
        [item.bookId]
      );

      if (rows.length === 0) {
        await client.query("ROLLBACK");
        return fail("One of the selected books was not found.", 404);
      }

      const book = rows[0];

      if (Number(book.physical_copies) < item.quantity) {
        await client.query("ROLLBACK");

        return fail(
          `Sorry! "${book.title}" only has ${book.physical_copies} print copies left (First-Come, First-Served).`,
          409
        );
      }

      const unitPrice = Number(book.price_bdt);

      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        throw new Error(`Invalid price for book: ${book.title}`);
      }

      subtotal += unitPrice * item.quantity;
      totalBooks += item.quantity;

      verifiedItems.push({
        ...item,
        unitPrice,
      });

      await client.query(
        `UPDATE books
         SET physical_copies = physical_copies - $1
         WHERE id = $2`,
        [item.quantity, item.bookId]
      );
    }

    // Bulk discount
    const discountPercent =
      totalBooks >= 5 ? 25 : totalBooks >= 2 ? 15 : 0;

    const discountAmount =
      (subtotal * discountPercent) / 100;

    const finalTotal = Number(
      (subtotal - discountAmount).toFixed(2)
    );

    // Save the order with the logged-in user's ID
    const { rows: orderRows } = await client.query(
      `INSERT INTO book_orders
        (
          user_id,
          student_id,
          department,
          phone,
          pickup_note,
          total_books,
          subtotal_bdt,
          discount_percent,
          final_total_bdt
        )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        user.id,
        studentId.trim(),
        department.trim(),
        phone.trim(),
        pickupNote.trim(),
        totalBooks,
        subtotal.toFixed(2),
        discountPercent,
        finalTotal,
      ]
    );

    const order = orderRows[0];

    // Save individual ordered books
    for (const item of verifiedItems) {
      await client.query(
        `INSERT INTO book_order_items
          (order_id, book_id, quantity, unit_price_bdt)
         VALUES ($1, $2, $3, $4)`,
        [
          order.id,
          item.bookId,
          item.quantity,
          item.unitPrice,
        ]
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({
      message: `Order #${order.id} confirmed via First-Come, First-Served!`,
      order,
    });
  } catch (err) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    console.error("Place order error:", err);

    return fail("Unable to place your order. Please try again.", 500);
  } finally {
    client?.release();
  }
}
