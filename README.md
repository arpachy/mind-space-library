
![Home Page](pic/homepage.png)

# 📚 Mind Space Library 📚
### A Smart Digital Reading & University Book Store Platform

## About the Project

**Mind Space Library** is a modern web-based academic platform designed to bring university learning resources together in one place. It aims to provide students and faculty members with convenient access to university lecture notes, academic books, digital reading materials, and physical book purchasing facilities.

The platform combines digital reading, physical book reservations, real-time availability tracking, and personal study notes management to create a more organized and accessible academic environment.

> **Demo Project Notice:** Mind Space Library is currently a demonstration project. The books and notes displayed on the platform are sample/demo materials, not actual university textbooks or official lecture notes. Real academic books and institutional lecture materials have not yet been integrated.

## Why This Project Was Built

University students often need access to lecture notes, reference books, and other academic resources throughout their semesters. However, these materials may be scattered across different platforms, making it difficult to find, access, and organize them efficiently.

**The main goal of Mind Space Library is to create a centralized academic resource platform where university students and faculty members can access relevant lecture notes and books in one convenient place.** It is designed to simplify digital learning, improve resource accessibility, reduce manual book reservation difficulties, and make academic materials easier to manage.

This project was developed as a demonstration of how technology can make university library services more accessible, organized, and efficient.

## Key Features & Benefits

### 1. Digital PDF Reading (30-Seat Access)

- Up to **30 students** can access the same digital book simultaneously.
- Each reading session remains active for 4 days.
- Automatic seat release allows other students to access the book when a session expires.
- Helps distribute limited digital resources fairly.

### 2. Faculty Priority Access

- Faculty members can bypass the regular 30-student reading limit.
- Supports uninterrupted access to digital resources for lecture preparation and academic purposes.

### 3. First-Come, First-Served (FCFS) Campus Book Store

- Students can reserve physical print books online.
- Student ID, department, and contact information are used during booking.
- Real-time database locking helps prevent double-booking and stock conflicts.
- Students can track their orders through the platform.

### 4. Automatic Bulk Discounts

Students receive automatic discounts when purchasing multiple books:

- **2–4 books:** 15% OFF
- **5 or more books:** 25% OFF

Discounts are calculated automatically based on the total number of books in an order.

### 5. Personal Study Notes Studio

- Provides a built-in space for reading and managing study notes.
- Students can organize personal study materials.
- Supports page-wise formulas, summaries, and revision notes.

## Importance in University Education

- **Centralized Academic Resources:** Brings university lecture notes and academic books together in one platform for students and faculty.
- **Easy Accessibility:** Allows users to access available learning resources from a computer or mobile device.
- **Better Resource Management:** Provides visibility into digital reading availability and physical book stock.
- **Fair Digital Access:** Limits simultaneous student reading sessions to distribute resources more efficiently.
- **Organized Learning:** Helps students keep their study notes and revision materials organized.
- **Reduced Manual Work:** Demonstrates how digital reservations and automated order tracking can reduce traditional manual library processes.

## Project Preview

The following screenshots demonstrate the platform's interface and major functionalities.
###  Student Dashboard
![Student Dashboard](pic/dashboard.png)


## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js (App Router), React, Tailwind CSS, Lucide Icons |
| Backend | Next.js API Routes, Node.js |
| Database | PostgreSQL |
| Database Concurrency | FOR UPDATE row-level locking |
| Authentication | JWT Authentication (HTTP-only cookies) |
| Password Security | bcryptjs |

## Demo Project Scope

This project demonstrates the core functionality and user experience of a smart university library platform.

Currently, sample books and demonstration notes are used to showcase the system. Actual university lecture notes, institutional books, and official academic resources have not yet been added.

The platform is designed with the future goal of supporting real academic resources so that students and faculty members can access university-related learning materials through a single organized system.

## Quick Setup

1. Clone the repository.
2. Navigate to the `frontend/` directory.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file and configure the required environment variables:

   ```env
   DATABASE_URL=your_database_url
   JWT_SECRET=your_jwt_secret
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open (http://localhost:3000/) in your browser.

---

**Mind Space Library — Making University Learning Resources More Accessible, Organized, and Convenient.**
