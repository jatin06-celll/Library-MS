const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');


router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM members ORDER BY last_name, first_name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM members WHERE member_id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Member not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post('/', async (req, res) => {
    try {
        const { first_name, last_name, email, phone, address, membership_type } = req.body;
        const [result] = await db.query(
            `INSERT INTO members (first_name, last_name, email, phone, address, membership_type) VALUES (?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, email, phone, address, membership_type || 'standard']
        );
        res.status(201).json({ message: 'Member added', member_id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.put('/:id', async (req, res) => {
    try {
        const { first_name, last_name, email, phone, address, membership_type, status } = req.body;
        const [result] = await db.query(
            `UPDATE members SET first_name=?, last_name=?, email=?, phone=?, address=?, membership_type=?, status=? WHERE member_id=?`,
            [first_name, last_name, email, phone, address, membership_type, status, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Member not found' });
        res.json({ message: 'Member updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM members WHERE member_id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Member not found' });
        res.json({ message: 'Member deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
