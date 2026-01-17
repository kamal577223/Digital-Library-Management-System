Digital Library Management System

A modern, full-stack library management solution built using a decoupled architecture with React, Node.js, and MySQL. This project provides a robust platform for managing library catalogs and transactions, featuring high-engagement UI components and automated database logic.

📖 Project Overview

The Digital Library Management System is designed to bridge the gap between traditional manual library records and the modern digital era. It offers two distinct experiences: a professional, high-performance landing page to attract new members and a secure, 3D-inspired Neumorphic dashboard for logged-in users and administrators.

Unlike standard management systems, this project utilizes MySQL Triggers to handle core business logic at the database level. This ensures that book availability is always accurate without needing additional code on the server or client side, making the system exceptionally reliable and fast.

🏎️ Working Overview
▶️ [Watch the demo](WORKING.mp4)


✨ Key Features

For Library Members (Users)

High-Engagement Landing Page: Features full-screen video backgrounds, scroll-triggered animations using Framer Motion, and real-time counter statistics.

Sketchy-Style Live Search: A unique, hand-drawn search bar that provides instant, real-time results as the user types, enhancing the discovery process.

Neumorphic User Dashboard: A clean, 3D-inspired interface for browsing the catalog and managing personal loans.

One-Click Borrowing & Returns: Simplified transaction system that updates status immediately.

For Library Staff (Administrators)

Admin Dashboard: Centralized control panel for full CRUD (Create, Read, Update, Delete) operations on Books, Authors, and Publishers.

Role-Based Access Control (RBAC): Secure authentication system that restricts administrative routes to verified accounts only.

Transaction Oversight: Detailed view of all active borrowings across the entire system.

🛠️ Technology Stack

Frontend: React.js, Framer Motion (Animations), Axios (API Requests), Tailwind CSS / Neumorphic CSS.

Backend: Node.js, Express.js (RESTful API).

Database: MySQL 8.0+ (Relational Database with SQL Triggers).

Security: JSON Web Tokens (JWT) for stateless authentication, Bcrypt.js for one-way password hashing.

🏗️ System Architecture

The system is built on a Three-Tier Architecture:

Presentation Layer: React-based Single Page Application (SPA).

Application Layer: Node.js/Express server acting as a secure intermediary.

Data Layer: Normalized MySQL database with triggers ensuring ACID compliance and data integrity.

🚀 Installation & Setup

Prerequisites

Node.js (v16.x or higher)

MySQL Community Server (v8.0 or higher)

NPM or Yarn

1. Database Configuration

Open MySQL Workbench and run the initial schema script to create the tables.

Important: Ensure you run the Trigger Scripts (after_book_borrow and after_book_return) to enable automated availability management.

(Optional) Run the demo data script to populate the catalog with famous books.

2. Backend Setup

Navigate to the backend folder.

Install dependencies: npm install.

Create a .env file and add your MySQL credentials:

DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=library_db
JWT_SECRET=your_secret_key


Start the server: npm start or nodemon server.js.

3. Frontend Setup

Navigate to the frontend folder.

Install dependencies: npm install.

Start the application: npm start.

The application will be available at http://localhost:3000.

⚙️ Core Logic: The SQL Triggers

A unique selling point of this project is the automation of the is_available flag in the BOOKS table. This is handled directly in the database to prevent "race conditions" where two users might try to borrow the same book at the exact same time.

Borrow Trigger: Automatically sets is_available = FALSE when a new record is inserted into the TRANSACTION table.

Return Trigger: Automatically sets is_available = TRUE when the RETURN_DATE is updated in the TRANSACTION table.

📜 Credits & References

This project was developed as a DBMS Mini Project.

Design Inspiration: Neumorphic design principles from CSS-Tricks and "sketchy" UI patterns.

Technical Docs: React documentation (react.dev) and MySQL Reference Manual.

Developer: Kamal Nath Mallick.

This project is for educational purposes as part of an undergraduate DBMS curriculum.