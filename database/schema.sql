-- ============================================================
-- Library Management System - Database Schema
-- Database: LBMs
-- ============================================================

CREATE DATABASE IF NOT EXISTS LBMs;
USE LBMs;

-- ============================================================
-- 1. CATEGORIES TABLE
-- Stores book categories/genres
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 2. AUTHORS TABLE
-- Stores author information
-- ============================================================
CREATE TABLE IF NOT EXISTS authors (
    author_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    bio TEXT,
    birth_year INT,
    nationality VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_author_name (last_name, first_name)
) ENGINE=InnoDB;

-- ============================================================
-- 3. PUBLISHERS TABLE
-- Stores publisher information
-- ============================================================
CREATE TABLE IF NOT EXISTS publishers (
    publisher_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 4. BOOKS TABLE
-- Core table storing all book records
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
    book_id INT AUTO_INCREMENT PRIMARY KEY,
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
    status ENUM('available', 'unavailable') DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (author_id) REFERENCES authors(author_id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (publisher_id) REFERENCES publishers(publisher_id) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL ON UPDATE CASCADE,

    INDEX idx_title (title),
    INDEX idx_isbn (isbn),
    INDEX idx_status (status),
    INDEX idx_category (category_id),
    INDEX idx_author (author_id)
) ENGINE=InnoDB;

-- ============================================================
-- 5. MEMBERS TABLE
-- Library members/patrons
-- ============================================================
CREATE TABLE IF NOT EXISTS members (
    member_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    membership_type ENUM('standard', 'premium', 'student') DEFAULT 'standard',
    membership_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    expiry_date DATE,
    max_books_allowed INT DEFAULT 5,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_member_name (last_name, first_name),
    INDEX idx_member_email (email),
    INDEX idx_member_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- 6. STAFF TABLE
-- Library staff/employees
-- ============================================================
CREATE TABLE IF NOT EXISTS staff (
    staff_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    role ENUM('librarian', 'assistant', 'admin') DEFAULT 'assistant',
    hire_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 7. TRANSACTIONS TABLE (Book Issue/Return)
-- Tracks all book borrowing and returning
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    staff_id INT,
    issue_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    due_date DATE NOT NULL,
    return_date DATE,
    status ENUM('issued', 'returned', 'overdue', 'lost') DEFAULT 'issued',
    fine_amount DECIMAL(10,2) DEFAULT 0.00,
    fine_paid BOOLEAN DEFAULT FALSE,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES staff(staff_id) ON DELETE SET NULL ON UPDATE CASCADE,

    INDEX idx_transaction_book (book_id),
    INDEX idx_transaction_member (member_id),
    INDEX idx_transaction_status (status),
    INDEX idx_transaction_dates (issue_date, due_date, return_date)
) ENGINE=InnoDB;

-- ============================================================
-- 8. FINES TABLE
-- Detailed fine tracking
-- ============================================================
CREATE TABLE IF NOT EXISTS fines (
    fine_id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    member_id INT NOT NULL,
    fine_amount DECIMAL(10,2) NOT NULL,
    fine_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    paid_date DATE,
    payment_status ENUM('pending', 'paid', 'waived') DEFAULT 'pending',
    reason VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE ON UPDATE CASCADE,

    INDEX idx_fine_member (member_id),
    INDEX idx_fine_status (payment_status)
) ENGINE=InnoDB;

-- ============================================================
-- 9. RESERVATIONS TABLE
-- Book reservation/hold system
-- ============================================================
CREATE TABLE IF NOT EXISTS reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    reservation_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    expiry_date DATE,
    status ENUM('active', 'fulfilled', 'cancelled', 'expired') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (book_id) REFERENCES books(book_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE ON UPDATE CASCADE,

    INDEX idx_reservation_book (book_id),
    INDEX idx_reservation_member (member_id),
    INDEX idx_reservation_status (status)
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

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
    DATEDIFF(CURRENT_DATE, t.due_date) AS days_overdue,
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
    DATEDIFF(CURRENT_DATE, t.due_date) AS days_overdue,
    DATEDIFF(CURRENT_DATE, t.due_date) * 2.00 AS estimated_fine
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
GROUP BY m.member_id, member_name;

-- ============================================================
-- STORED PROCEDURES
-- ============================================================

-- Procedure: Issue a book
DELIMITER //
CREATE PROCEDURE sp_issue_book(
    IN p_book_id INT,
    IN p_member_id INT,
    IN p_staff_id INT,
    IN p_due_days INT
)
BEGIN
    DECLARE v_available INT;
    DECLARE v_member_status VARCHAR(20);
    DECLARE v_current_borrowed INT;
    DECLARE v_max_allowed INT;

    -- Check book availability
    SELECT available_copies INTO v_available FROM books WHERE book_id = p_book_id;
    IF v_available IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Book not found';
    END IF;
    IF v_available <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No copies available for this book';
    END IF;

    -- Check member status
    SELECT status, max_books_allowed INTO v_member_status, v_max_allowed
    FROM members WHERE member_id = p_member_id;
    IF v_member_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Member not found';
    END IF;
    IF v_member_status != 'active' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Member account is not active';
    END IF;

    -- Check borrowing limit
    SELECT COUNT(*) INTO v_current_borrowed
    FROM transactions WHERE member_id = p_member_id AND status = 'issued';
    IF v_current_borrowed >= v_max_allowed THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Member has reached maximum borrowing limit';
    END IF;

    -- Issue the book
    INSERT INTO transactions (book_id, member_id, staff_id, issue_date, due_date, status)
    VALUES (p_book_id, p_member_id, p_staff_id, CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL p_due_days DAY), 'issued');

    -- Update book available copies
    UPDATE books SET available_copies = available_copies - 1,
           status = IF(available_copies - 1 = 0, 'unavailable', 'available')
    WHERE book_id = p_book_id;

    SELECT LAST_INSERT_ID() AS transaction_id, 'Book issued successfully' AS message;
END //
DELIMITER ;

-- Procedure: Return a book
DELIMITER //
CREATE PROCEDURE sp_return_book(
    IN p_transaction_id INT,
    IN p_fine_per_day DECIMAL(10,2)
)
BEGIN
    DECLARE v_book_id INT;
    DECLARE v_member_id INT;
    DECLARE v_due_date DATE;
    DECLARE v_days_overdue INT;
    DECLARE v_fine DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_status VARCHAR(20);

    -- Get transaction details
    SELECT book_id, member_id, due_date, status
    INTO v_book_id, v_member_id, v_due_date, v_status
    FROM transactions WHERE transaction_id = p_transaction_id;

    IF v_book_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Transaction not found';
    END IF;
    IF v_status = 'returned' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Book already returned';
    END IF;

    -- Calculate fine
    SET v_days_overdue = DATEDIFF(CURRENT_DATE, v_due_date);
    IF v_days_overdue > 0 THEN
        SET v_fine = v_days_overdue * p_fine_per_day;

        -- Insert fine record
        INSERT INTO fines (transaction_id, member_id, fine_amount, fine_date, reason)
        VALUES (p_transaction_id, v_member_id, v_fine, CURRENT_DATE,
                CONCAT('Overdue by ', v_days_overdue, ' days'));
    END IF;

    -- Update transaction
    UPDATE transactions
    SET return_date = CURRENT_DATE, status = 'returned', fine_amount = v_fine
    WHERE transaction_id = p_transaction_id;

    -- Update book available copies
    UPDATE books SET available_copies = available_copies + 1, status = 'available'
    WHERE book_id = v_book_id;

    SELECT p_transaction_id AS transaction_id, v_fine AS fine_amount,
           v_days_overdue AS days_overdue, 'Book returned successfully' AS message;
END //
DELIMITER ;

-- Procedure: Update overdue statuses
DELIMITER //
CREATE PROCEDURE sp_update_overdue()
BEGIN
    UPDATE transactions
    SET status = 'overdue'
    WHERE status = 'issued' AND due_date < CURRENT_DATE;

    SELECT ROW_COUNT() AS updated_count, 'Overdue statuses updated' AS message;
END //
DELIMITER ;

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Trigger: Auto-set expiry date based on membership type
DELIMITER //
CREATE TRIGGER trg_set_expiry_date
BEFORE INSERT ON members
FOR EACH ROW
BEGIN
    IF NEW.expiry_date IS NULL THEN
        SET NEW.expiry_date = CASE NEW.membership_type
            WHEN 'standard' THEN DATE_ADD(NEW.membership_date, INTERVAL 1 YEAR)
            WHEN 'premium' THEN DATE_ADD(NEW.membership_date, INTERVAL 2 YEAR)
            WHEN 'student' THEN DATE_ADD(NEW.membership_date, INTERVAL 6 MONTH)
        END;
    END IF;
END //
DELIMITER ;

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
