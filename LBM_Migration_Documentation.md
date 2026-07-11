# ============================================================
# LIBRARY MANAGEMENT SYSTEM (LBM) — Complete Project Documentation
# ============================================================
# Author       : Jatin
# Version      : 2.0 (React + Node.js Migration)
# Date         : 27 May 2026
# ============================================================


# TABLE OF CONTENTS
# ─────────────────
# 1.  Project Overview
# 2.  What Changed — Before vs After
# 3.  Technology Stack
# 4.  Project Folder Structure
# 5.  Environment Variables (.env) Configuration
# 6.  Backend Architecture (server/)
#       6.1  appServer.js — Entry Point
#       6.2  config/databasePool.js — MySQL Connection
#       6.3  Route Files — API Endpoints
# 7.  Frontend Architecture (client/)
#       7.1  main.jsx — React Entry Point
#       7.2  App.jsx — Root Component & Navigation
#       7.3  services/apiService.js — API Communication
#       7.4  context/ToastContext.jsx — Global Notifications
#       7.5  Reusable Components
#       7.6  Page Components
# 8.  Database Schema
# 9.  Application Flow — How Everything Works
# 10. API Endpoints Reference
# 11. How to Run the Project
# 12. File-by-File Changelog


---


# ════════════════════════════════════════════════════════════
# 1. PROJECT OVERVIEW
# ════════════════════════════════════════════════════════════

The Library Management System (LBM) is a full-stack web application that
helps libraries manage their books, members, transactions (issue/return),
authors, categories, publishers, and fines.

Version 2.0 was a complete architectural migration:
  • The frontend was rewritten from vanilla HTML/CSS/JS to React (with Vite)
  • The backend was restructured into its own folder with clearer file names
  • All sensitive configuration was moved into .env files
  • The UI was upgraded to a premium dark theme with modern design


---


# ════════════════════════════════════════════════════════════
# 2. WHAT CHANGED — BEFORE vs AFTER
# ════════════════════════════════════════════════════════════

## BEFORE (Version 1.0 — Monolithic)
  • Single Express server serving static files from public/ folder
  • Frontend: 1 HTML file (436 lines), 1 CSS file (367 lines), 1 JS file (653 lines)
  • All files lived in the root directory
  • Light theme, basic styling

## AFTER (Version 2.0 — React + Node.js)
  • Separated client/ (React + Vite) and server/ (Node.js + Express)
  • Frontend: 8 page components, 6 reusable components, context-based state
  • Backend: Same API logic, but reorganized with logical file names
  • Premium dark glassmorphism theme with Inter font
  • All secrets in .env files

## FILES DELETED (Old Structure)
  • public/index.html        — Replaced by React components
  • public/app.js             — Split into 8 page components + services
  • public/style.css           — Replaced by index.css + component CSS files
  • server.js (root)           — Moved to server/appServer.js
  • package.json (root)       — Replaced by server/package.json & client/package.json
  • .env (root)                — Moved to server/.env
  • config/db.js (root)       — Moved to server/config/databasePool.js
  • routes/*.js (root)        — Moved to server/routes/*Routes.js
  • node_modules/ (root)      — Each folder has its own node_modules now


---


# ════════════════════════════════════════════════════════════
# 3. TECHNOLOGY STACK
# ════════════════════════════════════════════════════════════

## Backend
  • Runtime:       Node.js
  • Framework:     Express.js v5
  • Database:      MySQL (mysql2/promise)
  • Config:        dotenv
  • CORS:          cors package

## Frontend
  • Library:       React 19
  • Build Tool:    Vite 8
  • Language:      JavaScript (JSX)
  • Styling:       Vanilla CSS (no framework)
  • Font:          Inter (Google Fonts)
  • State:         React useState + useContext

## Database
  • Engine:        MySQL (InnoDB)
  • Tables:        10 tables
  • Views:         5 views
  • Procedures:    3 stored procedures
  • Triggers:      1 trigger


---


# ════════════════════════════════════════════════════════════
# 4. PROJECT FOLDER STRUCTURE
# ════════════════════════════════════════════════════════════

LBM/
│
├── database/
│   └── schema.sql                         # Full MySQL DDL (tables, views, procedures, seeds)
│
├── server/                                # ── BACKEND ──
│   ├── .env                               # Secret config (DB creds, port, CORS)
│   ├── .env.example                       # Template for .env (no real secrets)
│   ├── package.json                       # Backend dependencies & scripts
│   ├── package-lock.json
│   ├── appServer.js                       # Express app entry point
│   ├── config/
│   │   └── databasePool.js                # MySQL connection pool
│   └── routes/
│       ├── bookRoutes.js                  # /api/books endpoints
│       ├── memberRoutes.js                # /api/members endpoints
│       ├── transactionRoutes.js           # /api/transactions endpoints
│       ├── authorRoutes.js                # /api/authors endpoints
│       ├── categoryRoutes.js              # /api/categories endpoints
│       ├── publisherRoutes.js             # /api/publishers endpoints
│       ├── fineRoutes.js                  # /api/fines endpoints
│       └── dashboardRoutes.js             # /api/dashboard endpoints
│
├── client/                                # ── FRONTEND ──
│   ├── .env                               # VITE_API_URL config
│   ├── package.json                       # Frontend dependencies & scripts
│   ├── index.html                         # HTML shell (Vite entry)
│   ├── vite.config.js                     # Vite configuration
│   └── src/
│       ├── main.jsx                       # React DOM entry — wraps App with ToastProvider
│       ├── App.jsx                        # Root component — sidebar + page switching
│       ├── index.css                      # Global styles & design tokens
│       │
│       ├── services/
│       │   └── apiService.js              # Centralized API fetch wrapper
│       │
│       ├── context/
│       │   └── ToastContext.jsx            # Global toast notification system
│       │
│       ├── components/                    # ── REUSABLE COMPONENTS ──
│       │   ├── NavigationSidebar.jsx      # Left navigation sidebar
│       │   ├── NavigationSidebar.css
│       │   ├── FormModal.jsx              # Reusable modal overlay for forms
│       │   ├── FormModal.css
│       │   ├── ConfirmDialog.jsx          # "Are you sure?" confirmation popup
│       │   ├── ConfirmDialog.css
│       │   ├── StatusBadge.jsx            # Colored status pills (issued, paid, etc.)
│       │   ├── StatusBadge.css
│       │   ├── StatsOverviewCard.jsx      # Dashboard stat metric card
│       │   ├── StatsOverviewCard.css
│       │   ├── ReusableDataTable.jsx      # Generic data table component
│       │   └── ReusableDataTable.css
│       │
│       └── pages/                         # ── PAGE COMPONENTS ──
│           ├── DashboardOverview.jsx      # Stats grid + recent transactions
│           ├── DashboardOverview.css
│           ├── BookManagement.jsx         # Book CRUD + search
│           ├── BookManagement.css
│           ├── MemberDirectory.jsx        # Member CRUD + search
│           ├── MemberDirectory.css
│           ├── TransactionTracker.jsx     # Issue/return books + overdue
│           ├── TransactionTracker.css
│           ├── AuthorRegistry.jsx         # Author CRUD
│           ├── AuthorRegistry.css
│           ├── CategoryOrganizer.jsx      # Category CRUD
│           ├── CategoryOrganizer.css
│           ├── PublisherDirectory.jsx     # Publisher CRUD
│           ├── PublisherDirectory.css
│           ├── FineManager.jsx            # Fine list + pay/waive
│           └── FineManager.css
│
└── LBM_Project_Documentation.md           # Original project documentation


---


# ════════════════════════════════════════════════════════════
# 5. ENVIRONMENT VARIABLES (.env) CONFIGURATION
# ════════════════════════════════════════════════════════════

## server/.env — Backend Configuration
# ┌──────────────┬─────────────────────────┬──────────────────────────────┐
# │ Variable     │ Value                   │ Purpose                      │
# ├──────────────┼─────────────────────────┼──────────────────────────────┤
# │ DB_HOST      │ localhost               │ MySQL server hostname        │
# │ DB_PORT      │ 3306                    │ MySQL server port            │
# │ DB_USER      │ root                    │ MySQL username               │
# │ DB_PASSWORD  │ Jatin0987               │ MySQL password               │
# │ DB_NAME      │ LBMs                    │ Database name                │
# │ PORT         │ 5000                    │ Backend server port          │
# │ CORS_ORIGIN  │ http://localhost:5173   │ Allowed frontend origin      │
# └──────────────┴─────────────────────────┴──────────────────────────────┘

## client/.env — Frontend Configuration
# ┌──────────────┬─────────────────────────┬──────────────────────────────┐
# │ Variable     │ Value                   │ Purpose                      │
# ├──────────────┼─────────────────────────┼──────────────────────────────┤
# │ VITE_API_URL │ http://localhost:5000   │ Backend API base URL         │
# └──────────────┴─────────────────────────┴──────────────────────────────┘

## Why .env?
  • Keeps passwords, API URLs, and ports OUT of source code
  • Different values for development vs production
  • server/.env.example exists as a template (safe to commit to git)
  • client/.env uses VITE_ prefix (required by Vite to expose to frontend)


---


# ════════════════════════════════════════════════════════════
# 6. BACKEND ARCHITECTURE (server/)
# ════════════════════════════════════════════════════════════

## 6.1 appServer.js — Entry Point

  What it does:
    1. Loads environment variables from .env using dotenv
    2. Creates an Express app
    3. Configures middleware:
       - CORS (allows requests from the React frontend origin)
       - JSON body parser
       - URL-encoded body parser
    4. Mounts all 8 API route modules under /api/*
    5. Adds a health check endpoint at /api/health
    6. Starts listening on PORT from .env (default: 5000)

  Flow:
    .env loaded → Express app created → Middleware applied →
    Routes mounted → Server starts listening on port 5000


## 6.2 config/databasePool.js — MySQL Connection

  What it does:
    1. Reads DB credentials from process.env (loaded by dotenv)
    2. Creates a MySQL connection POOL (not single connection)
       - Pool allows up to 10 concurrent connections
       - Connections are reused efficiently
    3. Tests the connection on startup and logs success/failure
    4. Exports the pool for use in all route files

  Why a pool?
    A pool manages multiple connections automatically. When a route
    needs to query the database, it borrows a connection from the pool,
    runs the query, and returns it. This is much faster than creating
    a new connection for every request.


## 6.3 Route Files — API Endpoints

  Each route file follows the same pattern:
    1. Import express.Router()
    2. Import the database pool from databasePool.js
    3. Define GET, POST, PUT, DELETE endpoints
    4. Each endpoint: runs SQL → returns JSON (or error)
    5. Export the router

  Naming Convention:  [entity]Routes.js
    Old: books.js     → New: bookRoutes.js
    Old: members.js   → New: memberRoutes.js
    etc.

  Route File Responsibilities:
  ┌───────────────────────┬──────────────────────────────────────────────────┐
  │ File                  │ What It Handles                                  │
  ├───────────────────────┼──────────────────────────────────────────────────┤
  │ bookRoutes.js         │ List, get, add, update, delete, search books     │
  │ memberRoutes.js       │ List, get, add, update, delete members           │
  │ transactionRoutes.js  │ List, active issues, issue book, return book,    │
  │                       │ update overdue, member history, overdue list     │
  │ authorRoutes.js       │ List, get, add, update, delete authors           │
  │ categoryRoutes.js     │ List, add, update, delete categories             │
  │ publisherRoutes.js    │ List, add, update, delete publishers             │
  │ fineRoutes.js         │ List fines, pay fine, waive fine, summary        │
  │ dashboardRoutes.js    │ Get stats, recent transactions, books by category│
  └───────────────────────┴──────────────────────────────────────────────────┘

  Stored Procedures Used:
    • sp_issue_book(book_id, member_id, staff_id, due_days)
      - Checks book availability, member status, borrowing limit
      - Creates transaction record, decrements available_copies
    • sp_return_book(transaction_id, fine_per_day)
      - Calculates overdue fine, creates fine record if needed
      - Updates transaction status, increments available_copies
    • sp_update_overdue()
      - Marks all past-due "issued" transactions as "overdue"


---


# ════════════════════════════════════════════════════════════
# 7. FRONTEND ARCHITECTURE (client/)
# ════════════════════════════════════════════════════════════

## 7.1 main.jsx — React Entry Point

  What it does:
    1. Imports React and ReactDOM
    2. Imports the ToastProvider (global notification system)
    3. Imports global CSS (index.css)
    4. Renders the App component wrapped in:
       StrictMode → ToastProvider → App

  Flow:
    Browser loads index.html → Vite serves main.jsx →
    React mounts <App /> inside <div id="root">


## 7.2 App.jsx — Root Component & Navigation

  What it does:
    1. Manages which page is currently active (state: activeSection)
    2. Renders the NavigationSidebar with activeSection + onNavigate callback
    3. Renders the current page component inside <main>
    4. Uses a switch statement to pick which page to show

  Navigation Flow:
    User clicks sidebar item → onNavigate("books") →
    setActiveSection("books") → App re-renders →
    switch returns <BookManagement /> → page loads its data


## 7.3 services/apiService.js — API Communication

  What it does:
    1. Reads VITE_API_URL from environment variables
    2. Exports a single function: apiService(url, method, body)
    3. Builds fetch options (method, headers, JSON body)
    4. Makes the HTTP request to the backend
    5. Parses the JSON response
    6. Throws an error if response is not OK

  Used by every page component to talk to the backend.

  Example:
    apiService('/api/books')                    → GET all books
    apiService('/api/books', 'POST', bookData)  → Create a book
    apiService('/api/books/5', 'PUT', bookData) → Update book #5
    apiService('/api/books/5', 'DELETE')         → Delete book #5


## 7.4 context/ToastContext.jsx — Global Notifications

  What it does:
    1. Creates a React Context for toast notifications
    2. ToastProvider component manages toast state (message, type, visible)
    3. showToast(message, type) function triggers a toast
    4. Toast auto-dismisses after 3 seconds
    5. useToast() hook lets any component trigger toasts

  Toast Types:
    • 'success' — Green background (operation succeeded)
    • 'error'   — Red background (operation failed)
    • '' (empty) — Neutral dark background


## 7.5 Reusable Components

  These components are shared across multiple pages:

  ┌─────────────────────────┬────────────────────────────────────────────────┐
  │ Component               │ Purpose & How It Works                         │
  ├─────────────────────────┼────────────────────────────────────────────────┤
  │ NavigationSidebar.jsx   │ Left sidebar with 8 nav items (one per page).  │
  │                         │ Receives activeSection & onNavigate props.     │
  │                         │ Highlights active item with gradient indicator.│
  │                         │ Collapses to icons-only on mobile (< 768px).  │
  ├─────────────────────────┼────────────────────────────────────────────────┤
  │ FormModal.jsx           │ Overlay modal for forms (add/edit entities).    │
  │                         │ Receives isOpen, onClose, title, children.     │
  │                         │ Backdrop click closes the modal.               │
  │                         │ Animated slide-up entrance.                    │
  ├─────────────────────────┼────────────────────────────────────────────────┤
  │ ConfirmDialog.jsx       │ "Are you sure?" popup for destructive actions. │
  │                         │ Replaces browser's native confirm() dialog.    │
  │                         │ Receives isOpen, message, onConfirm, onCancel. │
  ├─────────────────────────┼────────────────────────────────────────────────┤
  │ StatusBadge.jsx         │ Colored pill for status values.                │
  │                         │ Maps status strings to color classes:          │
  │                         │   issued→blue, returned→green, overdue→red,   │
  │                         │   paid→green, pending→amber, etc.             │
  ├─────────────────────────┼────────────────────────────────────────────────┤
  │ StatsOverviewCard.jsx   │ Dashboard metric card with icon & value.       │
  │                         │ Supports 5 color variants: blue, green,       │
  │                         │ orange, red, purple.                          │
  │                         │ Hover effect: lifts up with gradient top bar. │
  ├─────────────────────────┼────────────────────────────────────────────────┤
  │ ReusableDataTable.jsx   │ Generic table that takes columns array,       │
  │                         │ data array, and a renderRow function.          │
  │                         │ Shows emptyMessage when data is empty.         │
  │                         │ Consistent styling across all pages.           │
  └─────────────────────────┴────────────────────────────────────────────────┘


## 7.6 Page Components

  Each page handles one section of the app. All pages follow a similar pattern:
    1. useState for data, modal state, form fields
    2. useEffect to load data on mount
    3. API calls using apiService()
    4. Toast notifications using useToast()
    5. Renders search bar (if applicable), data table, modals

  ┌──────────────────────────┬─────────────────────────────────────────────────┐
  │ Page                     │ Features                                        │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ DashboardOverview.jsx    │ • 8 stat cards (books, copies, members, etc.)   │
  │                          │ • Recent transactions table (last 10)           │
  │                          │ • Loading spinner while fetching                │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ BookManagement.jsx       │ • Search bar (by title, ISBN, author, category) │
  │                          │ • Books data table with all fields              │
  │                          │ • Add/Edit modal with dropdown selects for      │
  │                          │   author, category, publisher                   │
  │                          │ • Delete with confirmation dialog               │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ MemberDirectory.jsx      │ • Search bar (client-side filtering)            │
  │                          │ • Members table with status badges              │
  │                          │ • Add/Edit modal with membership type select    │
  │                          │ • Delete with confirmation dialog               │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ TransactionTracker.jsx   │ • "Issue Book" button → opens modal with:      │
  │                          │   - Book dropdown (only available books)         │
  │                          │   - Member dropdown (only active members)        │
  │                          │   - Due days input                              │
  │                          │ • "Return Book" button → opens modal with:      │
  │                          │   - Active transaction dropdown                 │
  │                          │   - Fine per day input                          │
  │                          │ • "Update Overdue" button (batch update)        │
  │                          │ • Transactions table with fine amounts          │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ AuthorRegistry.jsx       │ • Authors table (name, nationality, year, bio)  │
  │                          │ • Add/Edit modal                                │
  │                          │ • Delete with confirmation                      │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ CategoryOrganizer.jsx    │ • Categories table (name, description)          │
  │                          │ • Add/Edit modal                                │
  │                          │ • Delete with confirmation                      │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ PublisherDirectory.jsx   │ • Publishers table (name, email, phone, website)│
  │                          │ • Add/Edit modal with address textarea          │
  │                          │ • Delete with confirmation                      │
  ├──────────────────────────┼─────────────────────────────────────────────────┤
  │ FineManager.jsx          │ • Fines table with payment status badges        │
  │                          │ • "Pay" button (marks fine as paid)             │
  │                          │ • "Waive" button (marks fine as waived)         │
  │                          │ • Both actions use confirmation dialog          │
  └──────────────────────────┴─────────────────────────────────────────────────┘


---


# ════════════════════════════════════════════════════════════
# 8. DATABASE SCHEMA
# ════════════════════════════════════════════════════════════

## Tables (10 total)

  1. categories     — Book genres/categories (Fiction, Science, etc.)
  2. authors        — Author profiles (name, nationality, bio)
  3. publishers     — Publisher details (name, address, contact)
  4. books          — Core book records (ISBN, title, copies, shelf)
  5. members        — Library members (name, email, membership type)
  6. staff          — Library employees (librarian, assistant, admin)
  7. transactions   — Book issue/return records
  8. fines          — Fine records (amount, payment status)
  9. reservations   — Book reservation/hold system
  10. book_authors  — Many-to-many link (books ↔ authors)

## Key Relationships

  books.author_id     → authors.author_id       (many-to-one)
  books.publisher_id  → publishers.publisher_id  (many-to-one)
  books.category_id   → categories.category_id   (many-to-one)
  transactions.book_id   → books.book_id         (many-to-one)
  transactions.member_id → members.member_id      (many-to-one)
  transactions.staff_id  → staff.staff_id         (many-to-one)
  fines.transaction_id   → transactions.transaction_id
  fines.member_id        → members.member_id

## Views (5 total)

  v_active_issues   — Shows all currently issued/overdue books with details
  v_book_inventory  — Full book inventory with author, category, publisher names
  v_member_history  — Complete borrowing history per member
  v_overdue_books   — Overdue books with estimated fines
  v_fines_summary   — Per-member fine totals (paid, pending)

## Stored Procedures (3 total)

  sp_issue_book(book_id, member_id, staff_id, due_days)
    → Validates availability, member status, borrowing limit
    → Creates transaction, decrements available_copies

  sp_return_book(transaction_id, fine_per_day)
    → Calculates overdue fine, creates fine record if overdue
    → Updates transaction status, increments available_copies

  sp_update_overdue()
    → Batch-marks all past-due "issued" records as "overdue"

## Trigger (1)

  trg_set_expiry_date (BEFORE INSERT on members)
    → Auto-sets expiry date based on membership type:
      standard = +1 year, premium = +2 years, student = +6 months


---


# ════════════════════════════════════════════════════════════
# 9. APPLICATION FLOW — HOW EVERYTHING WORKS
# ════════════════════════════════════════════════════════════

## Startup Flow

  STEP 1: Start Backend
    cd server → npm start
    → dotenv loads .env variables
    → databasePool.js creates MySQL connection pool
    → appServer.js mounts all routes
    → Express starts listening on port 5000
    → Console: "📚 Library Management System API running at http://localhost:5000"
    → Console: "✅ MySQL connected successfully to database: LBMs"

  STEP 2: Start Frontend
    cd client → npm run dev
    → Vite starts dev server on port 5173
    → Browser opens http://localhost:5173
    → index.html loads → main.jsx runs → App.jsx renders
    → NavigationSidebar + DashboardOverview page appear

## User Navigation Flow

    User clicks "Books" in sidebar
    → NavigationSidebar calls onNavigate("books")
    → App.jsx sets activeSection = "books"
    → App re-renders → switch returns <BookManagement />
    → BookManagement mounts → useEffect fires loadBooks()
    → loadBooks() calls apiService('/api/books')
    → apiService sends GET http://localhost:5000/api/books
    → Backend bookRoutes.js runs SQL query with JOINs
    → MySQL returns book data → Express sends JSON response
    → apiService receives JSON → setBooks(data)
    → React re-renders table with book data

## CRUD Flow (Example: Adding a Book)

    1. User clicks "+ Add Book" button
    2. BookManagement opens FormModal (loads author/category/publisher dropdowns)
    3. User fills form → clicks "Save"
    4. handleSave() calls apiService('/api/books', 'POST', formData)
    5. Backend bookRoutes.js receives POST → runs INSERT SQL
    6. MySQL inserts record → returns insertId
    7. Backend sends { message: 'Book added', book_id: 16 }
    8. Frontend receives response → shows "Book added" toast
    9. Modal closes → loadBooks() re-fetches all books
    10. Table updates with the new book

## Issue Book Flow

    1. User clicks "📤 Issue Book" on Transactions page
    2. TransactionTracker fetches available books + active members
    3. Modal opens with two dropdowns + due days input
    4. User selects book + member → clicks "Issue"
    5. Backend calls MySQL stored procedure: CALL sp_issue_book(...)
    6. Procedure checks: book available? member active? under limit?
    7. Creates transaction record, decrements available_copies
    8. Returns success → toast shows "Book issued successfully"

## Return Book Flow

    1. User clicks "📥 Return Book"
    2. TransactionTracker fetches active transactions
    3. Modal shows dropdown of active issues + fine per day input
    4. User selects transaction → clicks "Return"
    5. Backend calls: CALL sp_return_book(transaction_id, fine_per_day)
    6. Procedure calculates overdue days, creates fine if needed
    7. Updates transaction to "returned", increments available_copies
    8. Returns fine_amount + days_overdue
    9. Toast shows: "Book returned | Fine: ₹X (Y days overdue)"

## Error Handling Flow

    Any API error → apiService throws Error
    → Page component catches in try/catch
    → Calls showToast(err.message, 'error')
    → Red toast appears in bottom-right corner
    → Auto-dismisses after 3 seconds


---


# ════════════════════════════════════════════════════════════
# 10. API ENDPOINTS REFERENCE
# ════════════════════════════════════════════════════════════

  Base URL: http://localhost:5000

## Books (/api/books)
  GET    /api/books                    — List all books (with author, category, publisher names)
  GET    /api/books/:id                — Get single book by ID
  POST   /api/books                    — Add new book
  PUT    /api/books/:id                — Update book
  DELETE /api/books/:id                — Delete book
  GET    /api/books/search/:query      — Search books by title, ISBN, author, category

## Members (/api/members)
  GET    /api/members                  — List all members
  GET    /api/members/:id              — Get single member
  POST   /api/members                  — Add new member
  PUT    /api/members/:id              — Update member
  DELETE /api/members/:id              — Delete member

## Transactions (/api/transactions)
  GET    /api/transactions             — List all transactions
  GET    /api/transactions/active      — List active issues (view)
  GET    /api/transactions/overdue     — List overdue books (view)
  GET    /api/transactions/member/:id  — Member borrowing history
  POST   /api/transactions/issue       — Issue a book (stored procedure)
  POST   /api/transactions/return      — Return a book (stored procedure)
  POST   /api/transactions/update-overdue — Mark overdue transactions

## Authors (/api/authors)
  GET    /api/authors                  — List all authors
  GET    /api/authors/:id              — Get single author
  POST   /api/authors                  — Add new author
  PUT    /api/authors/:id              — Update author
  DELETE /api/authors/:id              — Delete author

## Categories (/api/categories)
  GET    /api/categories               — List all categories
  POST   /api/categories               — Add new category
  PUT    /api/categories/:id           — Update category
  DELETE /api/categories/:id           — Delete category

## Publishers (/api/publishers)
  GET    /api/publishers               — List all publishers
  POST   /api/publishers               — Add new publisher
  PUT    /api/publishers/:id           — Update publisher
  DELETE /api/publishers/:id           — Delete publisher

## Fines (/api/fines)
  GET    /api/fines                    — List all fines
  GET    /api/fines/summary            — Fines summary per member (view)
  PUT    /api/fines/pay/:id            — Mark fine as paid
  PUT    /api/fines/waive/:id          — Waive a fine

## Dashboard (/api/dashboard)
  GET    /api/dashboard/stats               — Dashboard statistics
  GET    /api/dashboard/recent-transactions — Last 10 transactions
  GET    /api/dashboard/books-by-category   — Book count per category

## Health Check
  GET    /api/health                   — Returns { status: 'ok' }


---


# ════════════════════════════════════════════════════════════
# 11. HOW TO RUN THE PROJECT
# ════════════════════════════════════════════════════════════

## Prerequisites
  • Node.js (v18 or higher)
  • MySQL Server running with database "LBMs" created
  • Run server/database/schema.sql to create tables, views, procedures, seed data

## Step 1: Setup Database
  Open MySQL and run:
    source C:/Users/jatin/OneDrive/Desktop/everything/LMS/server/database/schema.sql

## Step 2: Configure Environment
  Edit server/.env with your MySQL credentials:
    DB_HOST=localhost
    DB_PORT=3306
    DB_USER=root
    DB_PASSWORD=your_password
    DB_NAME=LBMs
    PORT=5000
    CORS_ORIGIN=http://localhost:5173

## Step 3: Install Dependencies
  Terminal 1:  cd server && npm install
  Terminal 2:  cd client && npm install

## Step 4: Start Backend
  cd server
  npm start
  → Should see: "✅ MySQL connected" and "📚 API running at http://localhost:5000"

## Step 5: Start Frontend
  cd client
  npm run dev
  → Should see: "VITE ready" and "Local: http://localhost:5173/"

## Step 6: Open Browser
  Navigate to http://localhost:5173
  → The Library Management System dashboard loads


---


# ════════════════════════════════════════════════════════════
# 12. FILE-BY-FILE CHANGELOG
# ════════════════════════════════════════════════════════════

## Files CREATED (New)

  server/appServer.js            — Express entry point (port 5000, CORS from .env)
  server/.env                    — All sensitive config
  server/.env.example            — Template without secrets
  server/package.json            — Backend dependencies
  server/config/databasePool.js  — MySQL pool (renamed from db.js)
  server/routes/bookRoutes.js    — Book API (renamed from books.js)
  server/routes/memberRoutes.js  — Member API (renamed from members.js)
  server/routes/transactionRoutes.js — Transaction API (renamed)
  server/routes/authorRoutes.js  — Author API (renamed)
  server/routes/categoryRoutes.js — Category API (renamed)
  server/routes/publisherRoutes.js — Publisher API (renamed)
  server/routes/fineRoutes.js    — Fine API (renamed)
  server/routes/dashboardRoutes.js — Dashboard API (renamed)
  client/.env                    — Frontend API URL config
  client/index.html              — HTML shell with meta tags
  client/src/main.jsx            — React entry with ToastProvider
  client/src/App.jsx             — Root component with navigation
  client/src/index.css           — Global dark theme styles
  client/src/services/apiService.js — Centralized API wrapper
  client/src/context/ToastContext.jsx — Global toast system
  client/src/components/NavigationSidebar.jsx + .css
  client/src/components/FormModal.jsx + .css
  client/src/components/ConfirmDialog.jsx + .css
  client/src/components/StatusBadge.jsx + .css
  client/src/components/StatsOverviewCard.jsx + .css
  client/src/components/ReusableDataTable.jsx + .css
  client/src/pages/DashboardOverview.jsx + .css
  client/src/pages/BookManagement.jsx + .css
  client/src/pages/MemberDirectory.jsx + .css
  client/src/pages/TransactionTracker.jsx + .css
  client/src/pages/AuthorRegistry.jsx + .css
  client/src/pages/CategoryOrganizer.jsx + .css
  client/src/pages/PublisherDirectory.jsx + .css
  client/src/pages/FineManager.jsx + .css

## Files DELETED (Old)

  public/index.html              — Replaced by React components
  public/app.js                  — Split into page components + apiService
  public/style.css               — Replaced by index.css + component CSS
  server.js (root)               — Replaced by server/appServer.js
  package.json (root)            — Replaced by server/ and client/ package.json
  package-lock.json (root)       — No longer needed
  .env (root)                    — Moved to server/.env
  config/db.js (root)            — Moved to server/config/databasePool.js
  routes/books.js (root)         — Moved to server/routes/bookRoutes.js
  routes/members.js (root)       — Moved to server/routes/memberRoutes.js
  routes/transactions.js (root)  — Moved to server/routes/transactionRoutes.js
  routes/authors.js (root)       — Moved to server/routes/authorRoutes.js
  routes/categories.js (root)    — Moved to server/routes/categoryRoutes.js
  routes/publishers.js (root)    — Moved to server/routes/publisherRoutes.js
  routes/fines.js (root)         — Moved to server/routes/fineRoutes.js
  routes/dashboard.js (root)     — Moved to server/routes/dashboardRoutes.js
  node_modules/ (root)           — Each subfolder has its own

## Files UNCHANGED

  server/database/schema.sql     — No changes (same DDL + seed data), moved into server/
  LBM_Project_Documentation.md  — Original documentation preserved


# ════════════════════════════════════════════════════════════
# END OF DOCUMENTATION
# ════════════════════════════════════════════════════════════
