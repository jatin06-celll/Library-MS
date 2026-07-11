const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');

// saari categories fetch karo
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM categories ORDER BY name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// nayi category add karo
router.post('/', async (req, res) => {
    try {
        const { name, description } = req.body;
        const { rows } = await db.query('INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING category_id', [name, description]);
        res.status(201).json({ message: 'Category added', category_id: rows[0].category_id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// category update karo
router.put('/:id', async (req, res) => {
    try {
        const { name, description } = req.body;
        const result = await db.query('UPDATE categories SET name=$1, description=$2 WHERE category_id=$3', [name, description, req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Category not found' });
        res.json({ message: 'Category updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// category delete karo
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM categories WHERE category_id = $1', [req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Category not found' });
        res.json({ message: 'Category deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
