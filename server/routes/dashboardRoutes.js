const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');


router.get('/stats', async (req, res) => {
    try {
        const [[totalBooks]] = await db.query('SELECT COUNT(*) AS count, SUM(total_copies) AS total_copies FROM books');
        const [[totalMembers]] = await db.query('SELECT COUNT(*) AS count FROM members WHERE status = "active"');
        const [[activeIssues]] = await db.query('SELECT COUNT(*) AS count FROM transactions WHERE status = "issued"');
        const [[overdueCount]] = await db.query('SELECT COUNT(*) AS count FROM transactions WHERE status = "issued" AND due_date < CURRENT_DATE');
        const [[totalFinesPending]] = await db.query('SELECT COALESCE(SUM(fine_amount), 0) AS total FROM fines WHERE payment_status = "pending"');
        const [[totalCategories]] = await db.query('SELECT COUNT(*) AS count FROM categories');
        const [[totalAuthors]] = await db.query('SELECT COUNT(*) AS count FROM authors');

        res.json({
            total_books: totalBooks.count,
            total_copies: totalBooks.total_copies || 0,
            active_members: totalMembers.count,
            active_issues: activeIssues.count,
            overdue_books: overdueCount.count,
            pending_fines: totalFinesPending.total,
            total_categories: totalCategories.count,
            total_authors: totalAuthors.count
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/recent-transactions', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT t.transaction_id, b.title AS book_title,
                   CONCAT(m.first_name, ' ', m.last_name) AS member_name,
                   t.issue_date, t.due_date, t.return_date, t.status
            FROM transactions t
            JOIN books b ON t.book_id = b.book_id
            JOIN members m ON t.member_id = m.member_id
            ORDER BY t.created_at DESC LIMIT 10
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/books-by-category', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT c.name AS category, COUNT(b.book_id) AS count
            FROM categories c
            LEFT JOIN books b ON c.category_id = b.category_id
            GROUP BY c.category_id, c.name
            ORDER BY count DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
