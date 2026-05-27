const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');


router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT f.*, 
                   CONCAT(m.first_name, ' ', m.last_name) AS member_name,
                   b.title AS book_title
            FROM fines f
            JOIN members m ON f.member_id = m.member_id
            JOIN transactions t ON f.transaction_id = t.transaction_id
            JOIN books b ON t.book_id = b.book_id
            ORDER BY f.fine_date DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/summary', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM v_fines_summary');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.put('/pay/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            `UPDATE fines SET payment_status = 'paid', paid_date = CURRENT_DATE WHERE fine_id = ?`,
            [req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Fine not found' });
        res.json({ message: 'Fine paid successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.put('/waive/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            `UPDATE fines SET payment_status = 'waived' WHERE fine_id = ?`,
            [req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Fine not found' });
        res.json({ message: 'Fine waived' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
