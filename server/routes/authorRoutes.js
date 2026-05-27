const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');


router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM authors ORDER BY last_name, first_name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM authors WHERE author_id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Author not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post('/', async (req, res) => {
    try {
        const { first_name, last_name, bio, birth_year, nationality } = req.body;
        const [result] = await db.query(
            'INSERT INTO authors (first_name, last_name, bio, birth_year, nationality) VALUES (?, ?, ?, ?, ?)',
            [first_name, last_name, bio, birth_year, nationality]
        );
        res.status(201).json({ message: 'Author added', author_id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.put('/:id', async (req, res) => {
    try {
        const { first_name, last_name, bio, birth_year, nationality } = req.body;
        const [result] = await db.query(
            'UPDATE authors SET first_name=?, last_name=?, bio=?, birth_year=?, nationality=? WHERE author_id=?',
            [first_name, last_name, bio, birth_year, nationality, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Author not found' });
        res.json({ message: 'Author updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM authors WHERE author_id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Author not found' });
        res.json({ message: 'Author deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
