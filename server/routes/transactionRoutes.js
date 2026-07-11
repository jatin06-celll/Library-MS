const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');

// saari transactions fetch karo with book, member aur staff details
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query(`
            SELECT t.*,
                   b.title AS book_title, b.isbn,
                   CONCAT(m.first_name, ' ', m.last_name) AS member_name,
                   CONCAT(s.first_name, ' ', s.last_name) AS staff_name
            FROM transactions t
            JOIN books b ON t.book_id = b.book_id
            JOIN members m ON t.member_id = m.member_id
            LEFT JOIN staff s ON t.staff_id = s.staff_id
            ORDER BY t.issue_date DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// sirf active issues dikhao (jo abhi tak return nahi hui)
router.get('/active', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM v_active_issues');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// overdue books dikhao (due date nikal gayi hai)
router.get('/overdue', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM v_overdue_books');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ek member ki puri history lao
router.get('/member/:id', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM v_member_history WHERE member_id = $1', [req.params.id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// book issue karo member ko - stored procedure use ho raha hai
router.post('/issue', async (req, res) => {
    try {
        const { book_id, member_id, staff_id, due_days } = req.body;
        const { rows } = await db.query('SELECT * FROM sp_issue_book($1, $2, $3, $4)', [book_id, member_id, staff_id || null, due_days || 14]);
        res.status(201).json(rows[0]);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// book return karo - fine bhi calculate hoga agar late hai toh
router.post('/return', async (req, res) => {
    try {
        const { transaction_id, fine_per_day } = req.body;
        const { rows } = await db.query('SELECT * FROM sp_return_book($1, $2)', [transaction_id, fine_per_day || 2.00]);
        res.json(rows[0]);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// overdue status update karo saari pending transactions ka
router.post('/update-overdue', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM sp_update_overdue()');
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
