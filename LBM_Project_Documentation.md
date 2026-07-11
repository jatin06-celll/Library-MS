# 📚 Library Management System (LMS) — Complete Project Documentation

> **Database**: MySQL `LBMs` | **Backend**: Node.js + Express | **Frontend**: Vanilla HTML/CSS/JS
> **Server**: `localhost:3000` | **MySQL**: `root@localhost:3306`

---

## 1. Project Overview

The Library Management System (LMS) is a full-stack web application designed to manage day-to-day operations of a library — including book cataloging, member registration, book issue/return tracking, fine management, and reservations. The **primary focus of this project is the relational database design** using MySQL, ensuring data integrity through foreign keys, normalization, stored procedures, views, triggers, and indexes.

### Key Features
- **Book Management** — Add, edit, delete, and search books by title, author, ISBN, or category
- **Member Management** — Register members with standard/premium/student tiers
- **Issue & Return System** — Issue books via stored procedures with validation; auto-calculate fines on return
- **Fine Tracking** — Dedicated fine table with pay/waive actions
- **Overdue Detection** — Views and procedures to identify and flag overdue books
- **Reservation System** — Members can reserve books that are currently unavailable
- **Dashboard Analytics** — Aggregated stats (total books, active issues, overdue count, pending fines)

---

## 2. Project Folder Structure

```
LBM/
├── .env                        # Environment variables (DB credentials, port)
├── server.js                   # Express server entry point
├── package.json                # NPM dependencies & scripts
│
├── config/
│   └── db.js                   # MySQL connection pool (mysql2/promise)
│
├── database/
│   └── schema.sql              # ⭐ Full database schema (tables, views, SPs, triggers, seed data)
│
├── routes/
│   ├── books.js                # /api/books — CRUD + search
│   ├── members.js              # /api/members — CRUD
│   ├── transactions.js         # /api/transactions — issue/return via stored procedures
│   ├── authors.js              # /api/authors — CRUD
│   ├── categories.js           # /api/categories — CRUD
│   ├── publishers.js           # /api/publishers — CRUD
│   ├── fines.js                # /api/fines — list, pay, waive
│   └── dashboard.js            # /api/dashboard — stats, recent transactions, charts
│
└── public/
    ├── index.html              # Single-page frontend with sidebar navigation
    ├── style.css               # Minimal CSS (sidebar, cards, tables, modals, badges)
    └── app.js                  # Frontend JS (API calls, DOM manipulation, CRUD logic)
```

---

## 3. Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Database** | MySQL 8.0 (InnoDB) | Relational database with ACID compliance |
| **Backend** | Node.js + Express.js | REST API server |
| **DB Driver** | mysql2/promise | Async MySQL connection pooling |
| **Frontend** | Vanilla HTML/CSS/JS | Minimal UI — no frameworks |
| **Other** | cors, dotenv | Cross-origin support & env config |

---

## 4. Database Design (Main Focus)

### 4.1 Database Name
```sql
CREATE DATABASE IF NOT EXISTS LBMs;
```

### 4.2 Storage Engine
All tables use **InnoDB** engine, which provides:
- **Foreign Key Constraints** — Referential integrity between related tables
- **Transactions** — ACID-compliant operations (commit/rollback)
- **Row-Level Locking** — Better concurrency for read/write operations
- **Crash Recovery** — Automatic recovery after unexpected failures

---

### 4.3 Entity-Relationship Diagram (ER Diagram)

```mermaid
erDiagram
    CATEGORIES ||--o{ BOOKS : "has"
    AUTHORS ||--o{ BOOKS : "wrote"
    PUBLISHERS ||--o{ BOOKS : "published"
    BOOKS ||--o{ TRANSACTIONS : "issued in"
    MEMBERS ||--o{ TRANSACTIONS : "borrows"
    STAFF ||--o{ TRANSACTIONS : "handled by"
    TRANSACTIONS ||--o{ FINES : "generates"
    MEMBERS ||--o{ FINES : "owes"
    BOOKS ||--o{ RESERVATIONS : "reserved"
    MEMBERS ||--o{ RESERVATIONS : "reserves"
    BOOKS }o--o{ AUTHORS : "book_authors (M:N)"

    CATEGORIES {
        INT category_id PK
        VARCHAR name UK
        TEXT description
    }
    AUTHORS {
        INT author_id PK
        VARCHAR first_name
        VARCHAR last_name
        TEXT bio
        INT birth_year
        VARCHAR nationality
    }
    PUBLISHERS {
        INT publisher_id PK
        VARCHAR name UK
        TEXT address
        VARCHAR phone
        VARCHAR email
        VARCHAR website
    }
    BOOKS {
        INT book_id PK
        VARCHAR isbn UK
        VARCHAR title
        INT author_id FK
        INT publisher_id FK
        INT category_id FK
        INT published_year
        VARCHAR edition
        INT pages
        VARCHAR language
        INT total_copies
        INT available_copies
        VARCHAR shelf_location
        ENUM status
    }
    MEMBERS {
        INT member_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email UK
        VARCHAR phone
        TEXT address
        ENUM membership_type
        DATE membership_date
        DATE expiry_date
        INT max_books_allowed
        ENUM status
    }
    STAFF {
        INT staff_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email UK
        VARCHAR phone
        ENUM role
        DATE hire_date
        ENUM status
    }
    TRANSACTIONS {
        INT transaction_id PK
        INT book_id FK
        INT member_id FK
        INT staff_id FK
        DATE issue_date
        DATE due_date
        DATE return_date
        ENUM status
        DECIMAL fine_amount
        BOOLEAN fine_paid
        TEXT remarks
    }
    FINES {
        INT fine_id PK
        INT transaction_id FK
        INT member_id FK
        DECIMAL fine_amount
        DATE fine_date
        DATE paid_date
        ENUM payment_status
        VARCHAR reason
    }
    RESERVATIONS {
        INT reservation_id PK
        INT book_id FK
        INT member_id FK
        DATE reservation_date
        DATE expiry_date
        ENUM status
    }
```

---

### 4.4 Table Descriptions (All 10 Tables)

---

#### Table 1: `categories`
**Purpose**: Stores book genres/categories (Fiction, Science, Technology, etc.)

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `category_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique category identifier |
| `name` | VARCHAR(100) | NOT NULL, UNIQUE | Category name (no duplicates) |
| `description` | TEXT | — | Optional description of the category |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Seed Data**: 10 categories — Fiction, Non-Fiction, Science, Technology, History, Biography, Fantasy, Mystery, Self-Help, Philosophy

---

#### Table 2: `authors`
**Purpose**: Stores author biographical information

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `author_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique author identifier |
| `first_name` | VARCHAR(100) | NOT NULL | Author's first name |
| `last_name` | VARCHAR(100) | NOT NULL | Author's last name |
| `bio` | TEXT | — | Short biography |
| `birth_year` | INT | — | Year of birth |
| `nationality` | VARCHAR(100) | — | Country of origin |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Index**: `idx_author_name (last_name, first_name)` — Composite index for faster name lookups

**Seed Data**: 10 authors — George Orwell, Jane Austen, Isaac Asimov, J.K. Rowling, Yuval Noah Harari, Robert C. Martin, Agatha Christie, Marcus Aurelius, Dale Carnegie, J.R.R. Tolkien

---

#### Table 3: `publishers`
**Purpose**: Stores publishing house details

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `publisher_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique publisher identifier |
| `name` | VARCHAR(200) | NOT NULL, UNIQUE | Publisher name |
| `address` | TEXT | — | Publisher address |
| `phone` | VARCHAR(20) | — | Contact phone |
| `email` | VARCHAR(100) | — | Contact email |
| `website` | VARCHAR(200) | — | Website URL |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Seed Data**: 5 publishers — Penguin Random House, HarperCollins, Bloomsbury Publishing, Pearson Education, O'Reilly Media

---

#### Table 4: `books` ⭐ (Core Table)
**Purpose**: The central table storing all book records in the library

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `book_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique book identifier |
| `isbn` | VARCHAR(20) | NOT NULL, UNIQUE | International Standard Book Number |
| `title` | VARCHAR(300) | NOT NULL | Book title |
| `author_id` | INT | FOREIGN KEY → `authors` | Primary author reference |
| `publisher_id` | INT | FOREIGN KEY → `publishers` | Publisher reference |
| `category_id` | INT | FOREIGN KEY → `categories` | Category/genre reference |
| `published_year` | INT | — | Year of publication |
| `edition` | VARCHAR(50) | — | Book edition (1st, Revised, etc.) |
| `pages` | INT | — | Number of pages |
| `language` | VARCHAR(50) | DEFAULT 'English' | Language of the book |
| `total_copies` | INT | NOT NULL, DEFAULT 1 | Total copies owned by library |
| `available_copies` | INT | NOT NULL, DEFAULT 1 | Currently available for issue |
| `shelf_location` | VARCHAR(50) | — | Physical shelf location (e.g., A1-01) |
| `status` | ENUM | 'available' / 'unavailable' | Current availability status |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Foreign Keys**:
| FK Column | References | ON DELETE | ON UPDATE |
|-----------|-----------|-----------|-----------|
| `author_id` | `authors(author_id)` | SET NULL | CASCADE |
| `publisher_id` | `publishers(publisher_id)` | SET NULL | CASCADE |
| `category_id` | `categories(category_id)` | SET NULL | CASCADE |

> **Design Decision**: `ON DELETE SET NULL` — If an author/publisher/category is deleted, the book record survives but loses the reference (set to NULL). This prevents orphaned data loss.

**Indexes**: `idx_title`, `idx_isbn`, `idx_status`, `idx_category`, `idx_author` — 5 indexes for optimized querying

**Seed Data**: 15 books including 1984, Pride and Prejudice, Foundation, Harry Potter series, Clean Code, The Hobbit, Lord of the Rings, etc.

---

#### Table 5: `members`
**Purpose**: Library members/patrons who can borrow books

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `member_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique member identifier |
| `first_name` | VARCHAR(100) | NOT NULL | Member's first name |
| `last_name` | VARCHAR(100) | NOT NULL | Member's last name |
| `email` | VARCHAR(150) | NOT NULL, UNIQUE | Email address (unique login) |
| `phone` | VARCHAR(20) | — | Phone number |
| `address` | TEXT | — | Residential address |
| `membership_type` | ENUM | 'standard' / 'premium' / 'student' | Tier with different privileges |
| `membership_date` | DATE | NOT NULL, DEFAULT CURRENT_DATE | Date of registration |
| `expiry_date` | DATE | — | Auto-set by trigger |
| `max_books_allowed` | INT | DEFAULT 5 | Maximum concurrent borrows |
| `status` | ENUM | 'active' / 'inactive' / 'suspended' | Account status |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Indexes**: `idx_member_name`, `idx_member_email`, `idx_member_status`

**Membership Tiers**:
| Tier | Expiry Period | Max Books |
|------|--------------|-----------|
| Standard | 1 Year | 5 |
| Premium | 2 Years | 5 |
| Student | 6 Months | 5 |

> The `expiry_date` is **automatically calculated by a BEFORE INSERT trigger** based on `membership_type`.

**Seed Data**: 8 members — Rahul Sharma, Priya Patel, Amit Kumar, Sneha Gupta, Vikram Singh, Ananya Reddy, Rohan Mehta, Kavya Nair

---

#### Table 6: `staff`
**Purpose**: Library employees who handle book issue/return operations

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `staff_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique staff identifier |
| `first_name` | VARCHAR(100) | NOT NULL | Staff first name |
| `last_name` | VARCHAR(100) | NOT NULL | Staff last name |
| `email` | VARCHAR(150) | NOT NULL, UNIQUE | Staff email |
| `phone` | VARCHAR(20) | — | Phone number |
| `role` | ENUM | 'librarian' / 'assistant' / 'admin' | Job role |
| `hire_date` | DATE | NOT NULL, DEFAULT CURRENT_DATE | Date of hiring |
| `status` | ENUM | 'active' / 'inactive' | Employment status |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Seed Data**: 3 staff — Admin User (admin), Sanjay Verma (librarian), Meera Joshi (assistant)

---

#### Table 7: `transactions` ⭐ (Critical Business Table)
**Purpose**: Tracks every book issue and return operation — the heart of the library's business logic

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `transaction_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique transaction ID |
| `book_id` | INT | FOREIGN KEY → `books`, NOT NULL | Which book was issued |
| `member_id` | INT | FOREIGN KEY → `members`, NOT NULL | Who borrowed it |
| `staff_id` | INT | FOREIGN KEY → `staff` | Who processed the issue |
| `issue_date` | DATE | NOT NULL, DEFAULT CURRENT_DATE | When the book was issued |
| `due_date` | DATE | NOT NULL | When the book should be returned |
| `return_date` | DATE | — | Actual return date (NULL if not returned) |
| `status` | ENUM | 'issued' / 'returned' / 'overdue' / 'lost' | Current transaction status |
| `fine_amount` | DECIMAL(10,2) | DEFAULT 0.00 | Fine amount (calculated on return) |
| `fine_paid` | BOOLEAN | DEFAULT FALSE | Whether the fine has been paid |
| `remarks` | TEXT | — | Optional notes |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Foreign Keys**:
| FK Column | References | ON DELETE | ON UPDATE |
|-----------|-----------|-----------|-----------|
| `book_id` | `books(book_id)` | CASCADE | CASCADE |
| `member_id` | `members(member_id)` | CASCADE | CASCADE |
| `staff_id` | `staff(staff_id)` | SET NULL | CASCADE |

> **Design Decision**: `ON DELETE CASCADE` for book_id and member_id — If a book or member is deleted, all related transaction records are also removed. Staff uses `SET NULL` since the transaction record should survive even if the staff member leaves.

**Indexes**: `idx_transaction_book`, `idx_transaction_member`, `idx_transaction_status`, `idx_transaction_dates (issue_date, due_date, return_date)` — Composite date index for range queries

**Seed Data**: 4 active transactions

---

#### Table 8: `fines`
**Purpose**: Detailed fine tracking — separate from transactions for independent financial management

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `fine_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique fine identifier |
| `transaction_id` | INT | FOREIGN KEY → `transactions`, NOT NULL | Which transaction caused the fine |
| `member_id` | INT | FOREIGN KEY → `members`, NOT NULL | Who owes the fine |
| `fine_amount` | DECIMAL(10,2) | NOT NULL | Fine amount in rupees |
| `fine_date` | DATE | NOT NULL, DEFAULT CURRENT_DATE | Date fine was recorded |
| `paid_date` | DATE | — | Date fine was paid (NULL if unpaid) |
| `payment_status` | ENUM | 'pending' / 'paid' / 'waived' | Payment status |
| `reason` | VARCHAR(200) | — | E.g., "Overdue by 5 days" |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

> **Why a separate fines table?** Separating fines from transactions follows normalization principles. It allows multiple fines per transaction, independent fine lifecycle management, and financial reporting without querying the entire transactions table.

**Indexes**: `idx_fine_member`, `idx_fine_status`

---

#### Table 9: `reservations`
**Purpose**: Allows members to reserve/hold books that are currently unavailable

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `reservation_id` | INT | PRIMARY KEY, AUTO_INCREMENT | Unique reservation ID |
| `book_id` | INT | FOREIGN KEY → `books`, NOT NULL | Book being reserved |
| `member_id` | INT | FOREIGN KEY → `members`, NOT NULL | Member making reservation |
| `reservation_date` | DATE | NOT NULL, DEFAULT CURRENT_DATE | When reservation was placed |
| `expiry_date` | DATE | — | When reservation expires |
| `status` | ENUM | 'active' / 'fulfilled' / 'cancelled' / 'expired' | Reservation state |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Record creation time |
| `updated_at` | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | Last modification time |

**Indexes**: `idx_reservation_book`, `idx_reservation_member`, `idx_reservation_status`

---

#### Table 10: `book_authors` (Junction/Bridge Table)
**Purpose**: Handles the **many-to-many relationship** between books and authors

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
| `book_id` | INT | COMPOSITE PRIMARY KEY, FK → `books` | Book reference |
| `author_id` | INT | COMPOSITE PRIMARY KEY, FK → `authors` | Author reference |

> The `books` table has a direct `author_id` column for the **primary author** (1:N relationship). The `book_authors` junction table handles cases where a book has **multiple co-authors** (M:N relationship). Both FK constraints use `ON DELETE CASCADE`.

---

### 4.5 Database Relationships Summary

| Relationship | Type | Description |
|-------------|------|-------------|
| `authors` → `books` | One-to-Many (1:N) | One author can write many books |
| `publishers` → `books` | One-to-Many (1:N) | One publisher can publish many books |
| `categories` → `books` | One-to-Many (1:N) | One category contains many books |
| `books` ↔ `authors` (via `book_authors`) | Many-to-Many (M:N) | A book can have multiple authors and vice versa |
| `books` → `transactions` | One-to-Many (1:N) | One book can be involved in many transactions |
| `members` → `transactions` | One-to-Many (1:N) | One member can have many transactions |
| `staff` → `transactions` | One-to-Many (1:N) | One staff can process many transactions |
| `transactions` → `fines` | One-to-Many (1:N) | One transaction can generate multiple fines |
| `members` → `fines` | One-to-Many (1:N) | One member can have many fines |
| `books` → `reservations` | One-to-Many (1:N) | One book can have many reservations |
| `members` → `reservations` | One-to-Many (1:N) | One member can make many reservations |

---

### 4.6 Normalization

The database follows **Third Normal Form (3NF)**:

1. **1NF** — All columns hold atomic (single) values. No repeating groups. Each table has a primary key.
2. **2NF** — No partial dependencies. All non-key columns fully depend on the entire primary key. (The `book_authors` junction table's composite PK ensures this.)
3. **3NF** — No transitive dependencies. Author details are in the `authors` table (not duplicated in `books`), publisher details in `publishers`, categories in `categories`.

**Example of normalization applied:**
- Instead of storing `author_name` directly in `books` (denormalized), we store `author_id` as a foreign key referencing the `authors` table. This eliminates data redundancy and update anomalies.

---

### 4.7 Indexes

Indexes are created to **speed up frequent queries** (searches, filters, JOINs):

| Table | Index Name | Columns | Purpose |
|-------|-----------|---------|---------|
| `authors` | `idx_author_name` | `(last_name, first_name)` | Fast author name lookup |
| `books` | `idx_title` | `(title)` | Book title search |
| `books` | `idx_isbn` | `(isbn)` | ISBN lookup |
| `books` | `idx_status` | `(status)` | Filter by availability |
| `books` | `idx_category` | `(category_id)` | Filter by category |
| `books` | `idx_author` | `(author_id)` | Filter by author |
| `members` | `idx_member_name` | `(last_name, first_name)` | Member name search |
| `members` | `idx_member_email` | `(email)` | Email lookup |
| `members` | `idx_member_status` | `(status)` | Filter active/inactive |
| `transactions` | `idx_transaction_book` | `(book_id)` | Find transactions by book |
| `transactions` | `idx_transaction_member` | `(member_id)` | Find transactions by member |
| `transactions` | `idx_transaction_status` | `(status)` | Filter by status |
| `transactions` | `idx_transaction_dates` | `(issue_date, due_date, return_date)` | Date range queries |
| `fines` | `idx_fine_member` | `(member_id)` | Find fines by member |
| `fines` | `idx_fine_status` | `(payment_status)` | Filter paid/pending |
| `reservations` | `idx_reservation_book` | `(book_id)` | Find reservations by book |
| `reservations` | `idx_reservation_member` | `(member_id)` | Find reservations by member |
| `reservations` | `idx_reservation_status` | `(status)` | Filter reservation status |

> **Total: 18 indexes** across 6 tables. UNIQUE constraints on `isbn`, `email`, and `name` columns also create implicit indexes.

---

### 4.8 Views (5 Virtual Tables)

Views are **pre-defined SQL queries** stored as virtual tables. They simplify complex joins and provide consistent, reusable data access.

---

#### View 1: `v_active_issues`
**Purpose**: Shows all currently issued/overdue books with member details and overdue day count

```sql
CREATE OR REPLACE VIEW v_active_issues AS
SELECT
    t.transaction_id,
    b.title AS book_title,
    b.isbn,
    CONCAT(m.first_name, ' ', m.last_name) AS member_name,
    m.email AS member_email,
    t.issue_date,
    t.due_date,
    DATEDIFF(CURRENT_DATE, t.due_date) AS days_overdue,
    t.status
FROM transactions t
JOIN books b ON t.book_id = b.book_id
JOIN members m ON t.member_id = m.member_id
WHERE t.status IN ('issued', 'overdue');
```

**Joins**: `transactions` → `books` → `members`
**Filter**: Only `issued` or `overdue` transactions
**Computed Column**: `days_overdue` — Uses `DATEDIFF()` to calculate how many days past the due date

**Use Case**: Used by the Return Book modal to show active issues. Also used to populate the active issues API endpoint.

---

#### View 2: `v_book_inventory`
**Purpose**: Complete book inventory with author, category, publisher names and copy counts

```sql
CREATE OR REPLACE VIEW v_book_inventory AS
SELECT
    b.book_id, b.isbn, b.title,
    CONCAT(a.first_name, ' ', a.last_name) AS author_name,
    c.name AS category,
    p.name AS publisher,
    b.total_copies,
    b.available_copies,
    (b.total_copies - b.available_copies) AS issued_copies,
    b.shelf_location,
    b.status
FROM books b
LEFT JOIN authors a ON b.author_id = a.author_id
LEFT JOIN categories c ON b.category_id = c.category_id
LEFT JOIN publishers p ON b.publisher_id = p.publisher_id;
```

**Joins**: `books` LEFT JOIN → `authors`, `categories`, `publishers`
**Computed Column**: `issued_copies = total_copies - available_copies`
**Why LEFT JOIN?**: A book might not have an author, category, or publisher assigned (nullable FKs), so LEFT JOIN ensures all books appear.

---

#### View 3: `v_member_history`
**Purpose**: Complete borrowing history for each member

```sql
CREATE OR REPLACE VIEW v_member_history AS
SELECT
    m.member_id,
    CONCAT(m.first_name, ' ', m.last_name) AS member_name,
    m.email, m.membership_type,
    b.title AS book_title,
    t.issue_date, t.due_date, t.return_date,
    t.status AS transaction_status,
    t.fine_amount
FROM members m
JOIN transactions t ON m.member_id = t.member_id
JOIN books b ON t.book_id = b.book_id
ORDER BY m.member_id, t.issue_date DESC;
```

**Use Case**: View all books a member has ever borrowed, sorted by most recent first.

---

#### View 4: `v_overdue_books`
**Purpose**: Lists all books that are past their due date and estimates the fine

```sql
CREATE OR REPLACE VIEW v_overdue_books AS
SELECT
    t.transaction_id,
    b.title, b.isbn,
    CONCAT(m.first_name, ' ', m.last_name) AS member_name,
    m.phone, m.email,
    t.issue_date, t.due_date,
    DATEDIFF(CURRENT_DATE, t.due_date) AS days_overdue,
    DATEDIFF(CURRENT_DATE, t.due_date) * 2.00 AS estimated_fine
FROM transactions t
JOIN books b ON t.book_id = b.book_id
JOIN members m ON t.member_id = m.member_id
WHERE t.status = 'issued' AND t.due_date < CURRENT_DATE;
```

**Computed Columns**:
- `days_overdue` — Number of days past due date
- `estimated_fine` — `days_overdue × ₹2.00` (default fine rate)

**Use Case**: Library staff can quickly see which books are overdue and contact the member (phone/email provided).

---

#### View 5: `v_fines_summary`
**Purpose**: Per-member financial summary with aggregated fine amounts

```sql
CREATE OR REPLACE VIEW v_fines_summary AS
SELECT
    m.member_id,
    CONCAT(m.first_name, ' ', m.last_name) AS member_name,
    COUNT(f.fine_id) AS total_fines,
    SUM(f.fine_amount) AS total_fine_amount,
    SUM(CASE WHEN f.payment_status = 'paid' THEN f.fine_amount ELSE 0 END) AS total_paid,
    SUM(CASE WHEN f.payment_status = 'pending' THEN f.fine_amount ELSE 0 END) AS total_pending
FROM members m
LEFT JOIN fines f ON m.member_id = f.member_id
GROUP BY m.member_id, member_name;
```

**Aggregations**: `COUNT`, `SUM`, conditional `CASE WHEN` for paid vs pending amounts
**Use Case**: Financial dashboard showing which members owe money.

---

### 4.9 Stored Procedures (3 Procedures)

Stored Procedures encapsulate **complex business logic** inside the database, ensuring data consistency even if the application layer has bugs.

---

#### Procedure 1: `sp_issue_book` — Issue a Book to a Member

```sql
CALL sp_issue_book(book_id, member_id, staff_id, due_days);
-- Example: CALL sp_issue_book(1, 2, 3, 14);
```

**Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `p_book_id` | INT | Book to issue |
| `p_member_id` | INT | Member borrowing |
| `p_staff_id` | INT | Staff processing (nullable) |
| `p_due_days` | INT | Number of days until due (e.g., 14) |

**Business Logic Flow**:
```
1. CHECK book exists          → If not: SIGNAL error "Book not found"
2. CHECK available_copies > 0 → If not: SIGNAL error "No copies available"
3. CHECK member exists        → If not: SIGNAL error "Member not found"
4. CHECK member status = 'active' → If not: SIGNAL error "Member not active"
5. CHECK current borrows < max_books_allowed → If exceeded: SIGNAL error "Max limit reached"
6. INSERT into transactions (issue_date = today, due_date = today + due_days)
7. UPDATE books: available_copies -= 1, set status to 'unavailable' if copies = 0
8. RETURN: transaction_id + success message
```

> **Why use a stored procedure?** This ensures **atomicity** — all 5 validations and 2 writes happen together inside the database. If the application crashes mid-operation, the database remains consistent.

---

#### Procedure 2: `sp_return_book` — Return a Borrowed Book

```sql
CALL sp_return_book(transaction_id, fine_per_day);
-- Example: CALL sp_return_book(1, 2.00);
```

**Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `p_transaction_id` | INT | Transaction to close |
| `p_fine_per_day` | DECIMAL(10,2) | Fine rate per overdue day (default ₹2.00) |

**Business Logic Flow**:
```
1. FETCH transaction details (book_id, member_id, due_date, status)
2. CHECK transaction exists   → If not: SIGNAL error "Transaction not found"
3. CHECK status ≠ 'returned' → If already returned: SIGNAL error
4. CALCULATE days_overdue = DATEDIFF(today, due_date)
5. IF overdue:
   a. Calculate fine = days_overdue × fine_per_day
   b. INSERT into fines table (with reason "Overdue by X days")
6. UPDATE transaction: return_date = today, status = 'returned', fine_amount = calculated fine
7. UPDATE books: available_copies += 1, status = 'available'
8. RETURN: transaction_id, fine_amount, days_overdue, success message
```

---

#### Procedure 3: `sp_update_overdue` — Batch Update Overdue Statuses

```sql
CALL sp_update_overdue();
```

**Business Logic**:
```sql
UPDATE transactions
SET status = 'overdue'
WHERE status = 'issued' AND due_date < CURRENT_DATE;
```

**Returns**: Count of records updated. This is called from the UI's "Update Overdue" button to batch-flag all overdue transactions.

---

### 4.10 Triggers (1 Trigger)

#### Trigger: `trg_set_expiry_date`
**Event**: `BEFORE INSERT ON members`
**Purpose**: Automatically calculates the `expiry_date` based on `membership_type`

```sql
BEFORE INSERT ON members
FOR EACH ROW:
    IF NEW.expiry_date IS NULL THEN
        SET expiry_date = CASE membership_type
            WHEN 'standard' → membership_date + 1 YEAR
            WHEN 'premium'  → membership_date + 2 YEARS
            WHEN 'student'  → membership_date + 6 MONTHS
        END
    END IF
```

> This means the application does **not** need to calculate expiry dates — the database handles it automatically. If `expiry_date` is explicitly provided, the trigger respects it (only fires when NULL).

---

### 4.11 ENUM Types Used

| Table | Column | Values | Purpose |
|-------|--------|--------|---------|
| `books` | `status` | `available`, `unavailable` | Book availability |
| `members` | `membership_type` | `standard`, `premium`, `student` | Membership tier |
| `members` | `status` | `active`, `inactive`, `suspended` | Account status |
| `staff` | `role` | `librarian`, `assistant`, `admin` | Job role |
| `staff` | `status` | `active`, `inactive` | Employment status |
| `transactions` | `status` | `issued`, `returned`, `overdue`, `lost` | Transaction state |
| `fines` | `payment_status` | `pending`, `paid`, `waived` | Fine payment state |
| `reservations` | `status` | `active`, `fulfilled`, `cancelled`, `expired` | Reservation state |

> ENUMs enforce **data integrity at the database level** — invalid values are rejected before they reach the application.

---

### 4.12 Foreign Key Actions Summary

| Child Table | FK Column | Parent Table | ON DELETE | ON UPDATE | Rationale |
|-------------|-----------|-------------|-----------|-----------|-----------|
| `books` | `author_id` | `authors` | SET NULL | CASCADE | Keep book even if author deleted |
| `books` | `publisher_id` | `publishers` | SET NULL | CASCADE | Keep book even if publisher deleted |
| `books` | `category_id` | `categories` | SET NULL | CASCADE | Keep book even if category deleted |
| `transactions` | `book_id` | `books` | CASCADE | CASCADE | Delete transactions if book deleted |
| `transactions` | `member_id` | `members` | CASCADE | CASCADE | Delete transactions if member deleted |
| `transactions` | `staff_id` | `staff` | SET NULL | CASCADE | Keep transaction if staff leaves |
| `fines` | `transaction_id` | `transactions` | CASCADE | CASCADE | Delete fines if transaction deleted |
| `fines` | `member_id` | `members` | CASCADE | CASCADE | Delete fines if member deleted |
| `reservations` | `book_id` | `books` | CASCADE | CASCADE | Delete reservation if book deleted |
| `reservations` | `member_id` | `members` | CASCADE | CASCADE | Delete reservation if member deleted |
| `book_authors` | `book_id` | `books` | CASCADE | CASCADE | Remove association if book deleted |
| `book_authors` | `author_id` | `authors` | CASCADE | CASCADE | Remove association if author deleted |

---

### 4.13 Seed Data Summary

| Table | Records | Examples |
|-------|---------|---------|
| `categories` | 10 | Fiction, Science, Technology, Fantasy, Mystery, Philosophy, etc. |
| `authors` | 10 | George Orwell, J.K. Rowling, Isaac Asimov, J.R.R. Tolkien, etc. |
| `publishers` | 5 | Penguin Random House, HarperCollins, Bloomsbury, Pearson, O'Reilly |
| `books` | 15 | 1984, Harry Potter, Clean Code, The Hobbit, Lord of the Rings, etc. |
| `members` | 8 | Rahul Sharma (premium), Priya Patel (standard), Amit Kumar (student), etc. |
| `staff` | 3 | Admin User (admin), Sanjay Verma (librarian), Meera Joshi (assistant) |
| `transactions` | 4 | 4 active book issues with different members and books |

---

## 5. Backend Architecture

### 5.1 Database Connection Pool

File: [db.js](file:///c:/Users/jatin/OneDrive/Desktop/LBM/config/db.js)

```javascript
const pool = mysql.createPool({
    host: process.env.DB_HOST,       // localhost
    port: process.env.DB_PORT,       // 3306
    user: process.env.DB_USER,       // root
    password: process.env.DB_PASSWORD, // Jatin0987
    database: process.env.DB_NAME,   // LBMs
    waitForConnections: true,
    connectionLimit: 10,             // Max 10 simultaneous connections
    queueLimit: 0,                   // Unlimited queue
    multipleStatements: true         // Allows multiple SQL statements
});
```

Uses **connection pooling** (not single connections) for:
- Reusing connections instead of opening/closing each time
- Handling concurrent requests without exhausting MySQL connections
- Automatic connection management (release back to pool after query)

### 5.2 API Endpoints

#### Books (`/api/books`)
| Method | Endpoint | Description | SQL Used |
|--------|---------|-------------|----------|
| GET | `/api/books` | List all books with author, category, publisher | `SELECT with 3 LEFT JOINs` |
| GET | `/api/books/:id` | Get single book details | `SELECT WHERE book_id = ?` |
| POST | `/api/books` | Add new book | `INSERT INTO books` |
| PUT | `/api/books/:id` | Update book | `UPDATE books SET ... WHERE` |
| DELETE | `/api/books/:id` | Delete book | `DELETE FROM books WHERE` |
| GET | `/api/books/search/:query` | Search by title/ISBN/author/category | `SELECT with LIKE and JOINs` |

#### Members (`/api/members`)
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/members` | List all members |
| GET | `/api/members/:id` | Get single member |
| POST | `/api/members` | Add new member (trigger sets expiry) |
| PUT | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Delete member (cascades to transactions/fines) |

#### Transactions (`/api/transactions`)
| Method | Endpoint | Description | SQL Used |
|--------|---------|-------------|----------|
| GET | `/api/transactions` | List all transactions with joins | `SELECT with 3 JOINs` |
| GET | `/api/transactions/active` | Active issues | `SELECT * FROM v_active_issues` (view) |
| GET | `/api/transactions/overdue` | Overdue books | `SELECT * FROM v_overdue_books` (view) |
| GET | `/api/transactions/member/:id` | Member history | `SELECT * FROM v_member_history` (view) |
| POST | `/api/transactions/issue` | Issue a book | `CALL sp_issue_book(...)` (stored proc) |
| POST | `/api/transactions/return` | Return a book | `CALL sp_return_book(...)` (stored proc) |
| POST | `/api/transactions/update-overdue` | Flag overdue | `CALL sp_update_overdue()` (stored proc) |

#### Authors, Categories, Publishers (`/api/authors`, `/api/categories`, `/api/publishers`)
All follow standard CRUD pattern: GET all, POST create, PUT update, DELETE remove.

#### Fines (`/api/fines`)
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/fines` | List all fines with member/book details |
| GET | `/api/fines/summary` | Aggregated fines per member (`v_fines_summary` view) |
| PUT | `/api/fines/pay/:id` | Mark fine as paid |
| PUT | `/api/fines/waive/:id` | Waive a fine |

#### Dashboard (`/api/dashboard`)
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/dashboard/stats` | 8 aggregate queries in one response |
| GET | `/api/dashboard/recent-transactions` | Last 10 transactions |
| GET | `/api/dashboard/books-by-category` | Books count per category (GROUP BY) |

---

## 6. Frontend Overview (Minimal UI)

The frontend is a **single-page application** (SPA) with no page reloads. Navigation is handled via JavaScript section toggling.

### 6.1 Pages/Sections
| Section | Features |
|---------|----------|
| **Dashboard** | 8 stat cards + recent transactions table |
| **Books** | Searchable table, Add/Edit modal, Delete button |
| **Members** | Searchable table, Add/Edit modal, Delete button |
| **Transactions** | Issue book, Return book, Update overdue |
| **Authors** | CRUD table with modal |
| **Categories** | CRUD table with modal |
| **Publishers** | CRUD table with modal |
| **Fines** | Fine list with Pay/Waive actions |

### 6.2 UI Components
- **Sidebar Navigation** — Fixed dark sidebar with emoji icons
- **Stat Cards** — Color-coded (blue, green, orange, red) numeric cards
- **Data Tables** — Full-width tables with hover effects
- **Modals** — Overlay forms for add/edit operations
- **Badges** — Color-coded status indicators (issued, returned, overdue, active, etc.)
- **Toast Notifications** — Bottom-right success/error messages
- **Search Bar** — Real-time search with Enter key support

---

## 7. How to Run the Project

### Prerequisites
- Node.js (v14+)
- MySQL 8.0 (running on `localhost:3306`)

### Step 1: Install Dependencies
```bash
cd LBM
npm install
```

### Step 2: Initialize Database
```bash
# Windows PowerShell:
Get-Content server\database\schema.sql -Raw | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pJatin0987

# Linux/Mac:
mysql -u root -pJatin0987 < server/database/schema.sql
```

### Step 3: Start Server
```bash
npm start
# or
node server.js
```

### Step 4: Open Browser
```
http://localhost:3000
```

---

## 8. Database Queries Used in the Application

### Simple Queries
```sql
-- Get all books ordered by title
SELECT * FROM books ORDER BY title;

-- Delete a member
DELETE FROM members WHERE member_id = 5;
```

### JOIN Queries
```sql
-- Books with author, category, publisher names (3-way JOIN)
SELECT b.*, 
       CONCAT(a.first_name, ' ', a.last_name) AS author_name,
       c.name AS category_name,
       p.name AS publisher_name
FROM books b
LEFT JOIN authors a ON b.author_id = a.author_id
LEFT JOIN categories c ON b.category_id = c.category_id
LEFT JOIN publishers p ON b.publisher_id = p.publisher_id;
```

### Search Query (LIKE with JOINs)
```sql
SELECT b.*, CONCAT(a.first_name, ' ', a.last_name) AS author_name, c.name AS category_name
FROM books b
LEFT JOIN authors a ON b.author_id = a.author_id
LEFT JOIN categories c ON b.category_id = c.category_id
WHERE b.title LIKE '%harry%' 
   OR b.isbn LIKE '%harry%' 
   OR CONCAT(a.first_name, ' ', a.last_name) LIKE '%harry%'
   OR c.name LIKE '%harry%';
```

### Aggregate Queries (Dashboard)
```sql
-- Total books and copies
SELECT COUNT(*) AS count, SUM(total_copies) AS total_copies FROM books;

-- Overdue count
SELECT COUNT(*) FROM transactions WHERE status = 'issued' AND due_date < CURRENT_DATE;

-- Pending fines total
SELECT COALESCE(SUM(fine_amount), 0) AS total FROM fines WHERE payment_status = 'pending';

-- Books per category (GROUP BY)
SELECT c.name AS category, COUNT(b.book_id) AS count
FROM categories c
LEFT JOIN books b ON c.category_id = b.category_id
GROUP BY c.category_id, c.name
ORDER BY count DESC;
```

### Stored Procedure Calls
```sql
-- Issue a book (with 5 validation checks)
CALL sp_issue_book(1, 2, 3, 14);

-- Return a book (auto-calculates fine)
CALL sp_return_book(1, 2.00);

-- Batch update overdue statuses
CALL sp_update_overdue();
```

---

## 9. Error Handling

### Database Level
- **SIGNAL SQLSTATE '45000'** — Custom errors raised in stored procedures (e.g., "No copies available", "Member not active")
- **UNIQUE constraints** — Prevent duplicate ISBNs, emails, category names
- **FOREIGN KEY constraints** — Prevent orphaned references
- **ENUM types** — Prevent invalid status values

### Application Level
- Every route wrapped in `try/catch`
- Error responses return `{ error: message }` with appropriate HTTP status codes (400, 404, 500)
- Frontend displays errors via toast notifications

---

## 10. Summary of Database Features Used

| Feature | Count | Details |
|---------|-------|---------|
| **Tables** | 10 | categories, authors, publishers, books, members, staff, transactions, fines, reservations, book_authors |
| **Views** | 5 | v_active_issues, v_book_inventory, v_member_history, v_overdue_books, v_fines_summary |
| **Stored Procedures** | 3 | sp_issue_book, sp_return_book, sp_update_overdue |
| **Triggers** | 1 | trg_set_expiry_date (BEFORE INSERT on members) |
| **Indexes** | 18+ | Including composite indexes and implicit UNIQUE indexes |
| **Foreign Keys** | 12 | With CASCADE and SET NULL actions |
| **ENUM Types** | 8 | For constrained value columns |
| **Aggregate Functions** | ✅ | COUNT, SUM, COALESCE, CASE WHEN |
| **JOIN Types** | ✅ | INNER JOIN, LEFT JOIN |
| **Date Functions** | ✅ | DATEDIFF, DATE_ADD, CURRENT_DATE, CURRENT_TIMESTAMP |
| **Normalization** | 3NF | Third Normal Form with junction table for M:N |
| **Seed Data** | ✅ | 15 books, 10 authors, 10 categories, 5 publishers, 8 members, 3 staff, 4 transactions |
