const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');

// saare publishers lao
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM publishers ORDER BY name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// naya publisher add karo
router.post('/', async (req, res) => {
    try {
        const { name, address, phone, email, website } = req.body;
        const { rows } = await db.query(
            'INSERT INTO publishers (name, address, phone, email, website) VALUES ($1, $2, $3, $4, $5) RETURNING publisher_id',
            [name, address, phone, email, website]
        );
        res.status(201).json({ message: 'Publisher added', publisher_id: rows[0].publisher_id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// publisher update karo
router.put('/:id', async (req, res) => {
    try {
        const { name, address, phone, email, website } = req.body;
        const result = await db.query(
            'UPDATE publishers SET name=$1, address=$2, phone=$3, email=$4, website=$5 WHERE publisher_id=$6',
            [name, address, phone, email, website, req.params.id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Publisher not found' });
        res.json({ message: 'Publisher updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// publisher delete karo
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM publishers WHERE publisher_id = $1', [req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Publisher not found' });
        res.json({ message: 'Publisher deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
