const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');


router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM publishers ORDER BY name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post('/', async (req, res) => {
    try {
        const { name, address, phone, email, website } = req.body;
        const [result] = await db.query(
            'INSERT INTO publishers (name, address, phone, email, website) VALUES (?, ?, ?, ?, ?)',
            [name, address, phone, email, website]
        );
        res.status(201).json({ message: 'Publisher added', publisher_id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.put('/:id', async (req, res) => {
    try {
        const { name, address, phone, email, website } = req.body;
        const [result] = await db.query(
            'UPDATE publishers SET name=?, address=?, phone=?, email=?, website=? WHERE publisher_id=?',
            [name, address, phone, email, website, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Publisher not found' });
        res.json({ message: 'Publisher updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM publishers WHERE publisher_id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Publisher not found' });
        res.json({ message: 'Publisher deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
