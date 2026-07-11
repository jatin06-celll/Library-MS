const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');

// saare authors fetch karo sorted by name
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM authors ORDER BY last_name, first_name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ek author ki details lao id se
router.get('/:id', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM authors WHERE author_id = $1', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Author not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// naya author add karo
router.post('/', async (req, res) => {
    try {
        const { first_name, last_name, bio, birth_year, nationality } = req.body;
        const { rows } = await db.query(
            'INSERT INTO authors (first_name, last_name, bio, birth_year, nationality) VALUES ($1, $2, $3, $4, $5) RETURNING author_id',
            [first_name, last_name, bio, birth_year, nationality]
        );
        res.status(201).json({ message: 'Author added', author_id: rows[0].author_id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// author ki info update karo
router.put('/:id', async (req, res) => {
    try {
        const { first_name, last_name, bio, birth_year, nationality } = req.body;
        const result = await db.query(
            'UPDATE authors SET first_name=$1, last_name=$2, bio=$3, birth_year=$4, nationality=$5 WHERE author_id=$6',
            [first_name, last_name, bio, birth_year, nationality, req.params.id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Author not found' });
        res.json({ message: 'Author updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// author delete karo
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM authors WHERE author_id = $1', [req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Author not found' });
        res.json({ message: 'Author deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
