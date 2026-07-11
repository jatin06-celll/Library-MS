-- ============================================================
-- Library Management System - Database Schema (PostgreSQL)
-- Database: LBMs
-- ============================================================

-- Run separately: CREATE DATABASE "LBMs";
-- Then connect to it: \c LBMs

-- ============================================================
-- CUSTOM TYPES & HELPER FUNCTION
-- ============================================================

-- Helper function for auto-updating updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. CATEGORIES TABLE
-- Stores book categories/genres
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 2. AUTHORS TABLE
-- Stores author information
-- ============================================================
CREATE TABLE IF NOT EXISTS authors (
    author_id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    bio TEXT,
    birth_year INT,
    nationality VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_author_name ON authors (last_name, first_name);

CREATE TRIGGER trg_authors_updated_at
    BEFORE UPDATE ON authors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 3. PUBLISHERS TABLE
-- Stores publisher information
-- ============================================================
CREATE TABLE IF NOT EXISTS publishers (
    publisher_id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_publishers_updated_at
    BEFORE UPDATE ON publishers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 4. BOOKS TABLE
-- Core table storing all book records
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
    book_id SERIAL PRIMARY KEY,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(300) NOT NULL,
    author_id INT,
    publisher_id INT,
    category_id INT,
    published_year INT,
    edition VARCHAR(50),
    pages INT,
    language VARCHAR(50) DEFAULT 'English',
    total_copies INT NOT NULL DEFAULT 1,
    available_copies INT NOT NULL DEFAULT 1,
    shelf_location VARCHAR(50),
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'unavailable')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (author_id) REFERENCES authors(author_id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (publisher_id) REFERENCES publishers(publisher_id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_title ON books (title);
CREATE INDEX idx_isbn ON books (isbn);
CREATE INDEX idx_status ON books (status);
CREATE INDEX idx_category ON books (category_id);
CREATE INDEX idx_author ON books (author_id);

CREATE TRIGGER trg_books_updated_at
    BEFORE UPDATE ON books
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 5. MEMBERS TABLE
-- Library members/patrons
-- ============================================================
CREATE TABLE IF NOT EXISTS members (
    member_id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    membership_type VARCHAR(20) DEFAULT 'standard' CHECK (membership_type IN ('standard', 'premium', 'student')),
    membership_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date DATE,
    max_books_allowed INT DEFAULT 5,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_member_name ON members (last_name, first_name);
CREATE INDEX idx_member_email ON members (email);
CREATE INDEX idx_member_status ON members (status);

CREATE TRIGGER trg_members_updated_at
    BEFORE UPDATE ON members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 6. STAFF TABLE
-- Library staff/employees
-- ============================================================
CREATE TABLE IF NOT EXISTS staff (
    staff_id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'assistant' CHECK (role IN ('librarian', 'assistant', 'admin')),
    hire_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_staff_updated_at
    BEFORE UPDATE ON staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 7. TRANSACTIONS TABLE (Book Issue/Return)
-- Tracks all book borrowing and returning
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id SERIAL PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    staff_id INT,
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    return_date DATE,
    status VARCHAR(20) DEFAULT 'issued' CHECK (status IN ('issued', 'returned', 'overdue', 'lost')),
    fine_amount DECIMAL(10,2) DEFAULT 0.00,
    fine_paid BOOLEAN DEFAULT FALSE,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES staff(staff_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_transaction_book ON transactions (book_id);
CREATE INDEX idx_transaction_member ON transactions (member_id);
CREATE INDEX idx_transaction_status ON transactions (status);
CREATE INDEX idx_transaction_dates ON transactions (issue_date, due_date, return_date);

CREATE TRIGGER trg_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 8. FINES TABLE
-- Detailed fine tracking
-- ============================================================
CREATE TABLE IF NOT EXISTS fines (
    fine_id SERIAL PRIMARY KEY,
    transaction_id INT NOT NULL,
    member_id INT NOT NULL,
    fine_amount DECIMAL(10,2) NOT NULL,
    fine_date DATE NOT NULL DEFAULT CURRENT_DATE,
    paid_date DATE,
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'waived')),
    reason VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_fine_member ON fines (member_id);
CREATE INDEX idx_fine_status ON fines (payment_status);

CREATE TRIGGER trg_fines_updated_at
    BEFORE UPDATE ON fines
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 9. RESERVATIONS TABLE
-- Book reservation/hold system
-- ============================================================
CREATE TABLE IF NOT EXISTS reservations (
    reservation_id SERIAL PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    reservation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'fulfilled', 'cancelled', 'expired')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX idx_reservation_book ON reservations (book_id);
CREATE INDEX idx_reservation_member ON reservations (member_id);
CREATE INDEX idx_reservation_status ON reservations (status);

CREATE TRIGGER trg_reservations_updated_at
    BEFORE UPDATE ON reservations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 10. BOOK_AUTHORS TABLE (Many-to-Many)
-- For books with multiple authors
-- ============================================================
CREATE TABLE IF NOT EXISTS book_authors (
    book_id INT NOT NULL,
    author_id INT NOT NULL,
    PRIMARY KEY (book_id, author_id),

    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (author_id) REFERENCES authors(author_id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
-- VIEWS
-- ============================================================

-- View: Active issued books with member & book details
CREATE OR REPLACE VIEW v_active_issues AS
SELECT
    t.transaction_id,
    b.title AS book_title,
    b.isbn,
    CONCAT(m.first_name, ' ', m.last_name) AS member_name,
    m.email AS member_email,
    t.issue_date,
    t.due_date,
    (CURRENT_DATE - t.due_date) AS days_overdue,
    t.status
FROM transactions t
JOIN books b ON t.book_id = b.book_id
JOIN members m ON t.member_id = m.member_id
WHERE t.status IN ('issued', 'overdue');

-- View: Book inventory summary
CREATE OR REPLACE VIEW v_book_inventory AS
SELECT
    b.book_id,
    b.isbn,
    b.title,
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

-- View: Member borrowing history
CREATE OR REPLACE VIEW v_member_history AS
SELECT
    m.member_id,
    CONCAT(m.first_name, ' ', m.last_name) AS member_name,
    m.email,
    m.membership_type,
    b.title AS book_title,
    t.issue_date,
    t.due_date,
    t.return_date,
    t.status AS transaction_status,
    t.fine_amount
FROM members m
JOIN transactions t ON m.member_id = t.member_id
JOIN books b ON t.book_id = b.book_id
ORDER BY m.member_id, t.issue_date DESC;

-- View: Overdue books
CREATE OR REPLACE VIEW v_overdue_books AS
SELECT
    t.transaction_id,
    b.title,
    b.isbn,
    CONCAT(m.first_name, ' ', m.last_name) AS member_name,
    m.phone,
    m.email,
    t.issue_date,
    t.due_date,
    (CURRENT_DATE - t.due_date) AS days_overdue,
    ((CURRENT_DATE - t.due_date) * 2.00) AS estimated_fine
FROM transactions t
JOIN books b ON t.book_id = b.book_id
JOIN members m ON t.member_id = m.member_id
WHERE t.status = 'issued' AND t.due_date < CURRENT_DATE;

-- View: Fines summary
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
GROUP BY m.member_id, m.first_name, m.last_name;

-- ============================================================
-- FUNCTIONS (replacing MySQL stored procedures)
-- ============================================================

-- Function: Issue a book
CREATE OR REPLACE FUNCTION sp_issue_book(
    p_book_id INT,
    p_member_id INT,
    p_staff_id INT,
    p_due_days INT
)
RETURNS TABLE(transaction_id INT, message TEXT) AS $$
DECLARE
    v_available INT;
    v_member_status VARCHAR(20);
    v_current_borrowed INT;
    v_max_allowed INT;
    v_transaction_id INT;
BEGIN
    -- Check book availability
    SELECT available_copies INTO v_available FROM books WHERE books.book_id = p_book_id;
    IF v_available IS NULL THEN
        RAISE EXCEPTION 'Book not found';
    END IF;
    IF v_available <= 0 THEN
        RAISE EXCEPTION 'No copies available for this book';
    END IF;

    -- Check member status
    SELECT members.status, members.max_books_allowed INTO v_member_status, v_max_allowed
    FROM members WHERE members.member_id = p_member_id;
    IF v_member_status IS NULL THEN
        RAISE EXCEPTION 'Member not found';
    END IF;
    IF v_member_status != 'active' THEN
        RAISE EXCEPTION 'Member account is not active';
    END IF;

    -- Check borrowing limit
    SELECT COUNT(*) INTO v_current_borrowed
    FROM transactions WHERE transactions.member_id = p_member_id AND transactions.status = 'issued';
    IF v_current_borrowed >= v_max_allowed THEN
        RAISE EXCEPTION 'Member has reached maximum borrowing limit';
    END IF;

    -- Issue the book
    INSERT INTO transactions (book_id, member_id, staff_id, issue_date, due_date, status)
    VALUES (p_book_id, p_member_id, p_staff_id, CURRENT_DATE, CURRENT_DATE + (p_due_days || ' days')::INTERVAL, 'issued')
    RETURNING transactions.transaction_id INTO v_transaction_id;

    -- Update book available copies
    UPDATE books SET available_copies = books.available_copies - 1,
           status = CASE WHEN books.available_copies - 1 = 0 THEN 'unavailable' ELSE 'available' END
    WHERE books.book_id = p_book_id;

    RETURN QUERY SELECT v_transaction_id, 'Book issued successfully'::TEXT;
END;
$$ LANGUAGE plpgsql;

-- Function: Return a book
CREATE OR REPLACE FUNCTION sp_return_book(
    p_transaction_id INT,
    p_fine_per_day DECIMAL(10,2)
)
RETURNS TABLE(ret_transaction_id INT, fine_amount DECIMAL(10,2), days_overdue INT, message TEXT) AS $$
DECLARE
    v_book_id INT;
    v_member_id INT;
    v_due_date DATE;
    v_days_overdue INT;
    v_fine DECIMAL(10,2) DEFAULT 0.00;
    v_status VARCHAR(20);
BEGIN
    -- Get transaction details
    SELECT t.book_id, t.member_id, t.due_date, t.status
    INTO v_book_id, v_member_id, v_due_date, v_status
    FROM transactions t WHERE t.transaction_id = p_transaction_id;

    IF v_book_id IS NULL THEN
        RAISE EXCEPTION 'Transaction not found';
    END IF;
    IF v_status = 'returned' THEN
        RAISE EXCEPTION 'Book already returned';
    END IF;

    -- Calculate fine
    v_days_overdue := CURRENT_DATE - v_due_date;
    IF v_days_overdue > 0 THEN
        v_fine := v_days_overdue * p_fine_per_day;

        -- Insert fine record
        INSERT INTO fines (transaction_id, member_id, fine_amount, fine_date, reason)
        VALUES (p_transaction_id, v_member_id, v_fine, CURRENT_DATE,
                CONCAT('Overdue by ', v_days_overdue, ' days'));
    END IF;

    -- Update transaction
    UPDATE transactions
    SET return_date = CURRENT_DATE, status = 'returned', fine_amount = v_fine
    WHERE transactions.transaction_id = p_transaction_id;

    -- Update book available copies
    UPDATE books SET available_copies = books.available_copies + 1, status = 'available'
    WHERE books.book_id = v_book_id;

    RETURN QUERY SELECT p_transaction_id, v_fine, v_days_overdue, 'Book returned successfully'::TEXT;
END;
$$ LANGUAGE plpgsql;

-- Function: Update overdue statuses
CREATE OR REPLACE FUNCTION sp_update_overdue()
RETURNS TABLE(updated_count BIGINT, message TEXT) AS $$
DECLARE
    v_count BIGINT;
BEGIN
    UPDATE transactions
    SET status = 'overdue'
    WHERE status = 'issued' AND due_date < CURRENT_DATE;

    GET DIAGNOSTICS v_count = ROW_COUNT;

    RETURN QUERY SELECT v_count, 'Overdue statuses updated'::TEXT;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Trigger: Auto-set expiry date based on membership type
CREATE OR REPLACE FUNCTION trg_set_expiry_date_fn()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.expiry_date IS NULL THEN
        NEW.expiry_date := CASE NEW.membership_type
            WHEN 'standard' THEN NEW.membership_date + INTERVAL '1 year'
            WHEN 'premium' THEN NEW.membership_date + INTERVAL '2 years'
            WHEN 'student' THEN NEW.membership_date + INTERVAL '6 months'
        END;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_expiry_date
    BEFORE INSERT ON members
    FOR EACH ROW EXECUTE FUNCTION trg_set_expiry_date_fn();

-- ============================================================
-- SEED DATA
-- ============================================================

-- Categories
INSERT INTO categories (name, description) VALUES
('Fiction', 'Literary and contemporary fiction'),
('Non-Fiction', 'Factual and informational books'),
('Science', 'Scientific literature and textbooks'),
('Technology', 'Computer science and technology'),
('History', 'Historical accounts and analyses'),
('Biography', 'Life stories and memoirs'),
('Fantasy', 'Fantasy and magical realism'),
('Mystery', 'Mystery and thriller novels'),
('Self-Help', 'Personal development and self-improvement'),
('Philosophy', 'Philosophical works and treatises');

-- Authors
INSERT INTO authors (first_name, last_name, bio, birth_year, nationality) VALUES
('George', 'Orwell', 'English novelist and essayist', 1903, 'British'),
('Jane', 'Austen', 'English novelist known for romantic fiction', 1775, 'British'),
('Isaac', 'Asimov', 'American writer and professor of biochemistry', 1920, 'American'),
('J.K.', 'Rowling', 'British author, best known for Harry Potter series', 1965, 'British'),
('Yuval Noah', 'Harari', 'Israeli historian and professor', 1976, 'Israeli'),
('Robert C.', 'Martin', 'American software engineer and author', 1952, 'American'),
('Agatha', 'Christie', 'English writer known for detective novels', 1890, 'British'),
('Marcus', 'Aurelius', 'Roman Emperor and Stoic philosopher', 121, 'Roman'),
('Dale', 'Carnegie', 'American writer and lecturer', 1888, 'American'),
('J.R.R.', 'Tolkien', 'English writer and philologist', 1892, 'British');

-- Publishers
INSERT INTO publishers (name, address, phone, email, website) VALUES
('Penguin Random House', 'New York, USA', '+1-212-782-9000', 'info@penguinrandomhouse.com', 'www.penguinrandomhouse.com'),
('HarperCollins', 'New York, USA', '+1-212-207-7000', 'info@harpercollins.com', 'www.harpercollins.com'),
('Bloomsbury Publishing', 'London, UK', '+44-20-7631-5600', 'info@bloomsbury.com', 'www.bloomsbury.com'),
('Pearson Education', 'London, UK', '+44-20-7010-2000', 'info@pearson.com', 'www.pearson.com'),
('OReilly Media', 'Sebastopol, USA', '+1-707-827-7000', 'info@oreilly.com', 'www.oreilly.com');

-- Books
INSERT INTO books (isbn, title, author_id, publisher_id, category_id, published_year, edition, pages, total_copies, available_copies, shelf_location) VALUES
('978-0451524935', '1984', 1, 1, 1, 1949, '1st', 328, 5, 5, 'A1-01'),
('978-0141439518', 'Pride and Prejudice', 2, 1, 1, 1813, 'Revised', 432, 3, 3, 'A1-02'),
('978-0553293357', 'Foundation', 3, 1, 7, 1951, '1st', 244, 4, 4, 'B2-01'),
('978-0747532699', 'Harry Potter and the Philosophers Stone', 4, 3, 7, 1997, '1st', 223, 6, 6, 'C1-01'),
('978-0062316097', 'Sapiens: A Brief History of Humankind', 5, 2, 5, 2011, '1st', 443, 3, 3, 'D1-01'),
('978-0132350884', 'Clean Code', 6, 4, 4, 2008, '1st', 464, 4, 4, 'E1-01'),
('978-0062073488', 'Murder on the Orient Express', 7, 2, 8, 1934, '1st', 274, 3, 3, 'F1-01'),
('978-0140449334', 'Meditations', 8, 1, 10, 180, 'Modern Library', 256, 2, 2, 'G1-01'),
('978-0671027032', 'How to Win Friends and Influence People', 9, 1, 9, 1936, 'Revised', 288, 3, 3, 'H1-01'),
('978-0547928227', 'The Hobbit', 10, 2, 7, 1937, '75th Anniversary', 300, 5, 5, 'C1-02'),
('978-0451526342', 'Animal Farm', 1, 1, 1, 1945, '1st', 112, 4, 4, 'A1-03'),
('978-0553382563', 'I, Robot', 3, 1, 3, 1950, '1st', 224, 3, 3, 'B2-02'),
('978-0747538486', 'Harry Potter and the Chamber of Secrets', 4, 3, 7, 1998, '1st', 251, 5, 5, 'C1-03'),
('978-0544003415', 'The Lord of the Rings', 10, 2, 7, 1954, 'Revised', 1178, 3, 3, 'C1-04'),
('978-0141187761', 'Sense and Sensibility', 2, 1, 1, 1811, 'Classic', 409, 2, 2, 'A1-04');

-- Members
INSERT INTO members (first_name, last_name, email, phone, address, membership_type) VALUES
('Rahul', 'Sharma', 'rahul.sharma@email.com', '9876543210', '12 MG Road, Delhi', 'premium'),
('Priya', 'Patel', 'priya.patel@email.com', '9876543211', '45 Park Street, Mumbai', 'standard'),
('Amit', 'Kumar', 'amit.kumar@email.com', '9876543212', '78 Residency Road, Bangalore', 'student'),
('Sneha', 'Gupta', 'sneha.gupta@email.com', '9876543213', '23 Civil Lines, Jaipur', 'standard'),
('Vikram', 'Singh', 'vikram.singh@email.com', '9876543214', '56 Mall Road, Chandigarh', 'premium'),
('Ananya', 'Reddy', 'ananya.reddy@email.com', '9876543215', '89 Jubilee Hills, Hyderabad', 'student'),
('Rohan', 'Mehta', 'rohan.mehta@email.com', '9876543216', '34 FC Road, Pune', 'standard'),
('Kavya', 'Nair', 'kavya.nair@email.com', '9876543217', '67 MG Road, Kochi', 'premium');

-- Staff
INSERT INTO staff (first_name, last_name, email, phone, role) VALUES
('Admin', 'User', 'admin@library.com', '9000000001', 'admin'),
('Sanjay', 'Verma', 'sanjay.verma@library.com', '9000000002', 'librarian'),
('Meera', 'Joshi', 'meera.joshi@library.com', '9000000003', 'assistant');

-- Sample Transactions
INSERT INTO transactions (book_id, member_id, staff_id, issue_date, due_date, status) VALUES
(1, 1, 2, '2026-04-01', '2026-04-15', 'issued'),
(4, 2, 2, '2026-04-05', '2026-04-19', 'issued'),
(6, 3, 3, '2026-03-20', '2026-04-03', 'issued'),
(10, 4, 2, '2026-04-10', '2026-04-24', 'issued');

-- Update available copies for issued books
UPDATE books SET available_copies = available_copies - 1 WHERE book_id IN (1, 4, 6, 10);
UPDATE books SET status = 'unavailable' WHERE available_copies = 0;
