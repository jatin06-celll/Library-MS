const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');


router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT b.*, 
                   CONCAT(a.first_name, ' ', a.last_name) AS author_name,
                   c.name AS category_name,
                   p.name AS publisher_name
            FROM books b
            LEFT JOIN authors a ON b.author_id = a.author_id
            LEFT JOIN categories c ON b.category_id = c.category_id
            LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
            ORDER BY b.title
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT b.*, 
                   CONCAT(a.first_name, ' ', a.last_name) AS author_name,
                   c.name AS category_name,
                   p.name AS publisher_name
            FROM books b
            LEFT JOIN authors a ON b.author_id = a.author_id
            LEFT JOIN categories c ON b.category_id = c.category_id
            LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
            WHERE b.book_id = ?
        `, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Book not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post('/', async (req, res) => {
    try {
        const { isbn, title, author_id, publisher_id, category_id, published_year, edition, pages, language, total_copies, shelf_location } = req.body;
        const [result] = await db.query(
            `INSERT INTO books (isbn, title, author_id, publisher_id, category_id, published_year, edition, pages, language, total_copies, available_copies, shelf_location)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [isbn, title, author_id || null, publisher_id || null, category_id || null, published_year, edition, pages, language || 'English', total_copies || 1, total_copies || 1, shelf_location]
        );
        res.status(201).json({ message: 'Book added', book_id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.put('/:id', async (req, res) => {
    try {
        const { isbn, title, author_id, publisher_id, category_id, published_year, edition, pages, language, total_copies, available_copies, shelf_location, status } = req.body;
        const [result] = await db.query(
            `UPDATE books SET isbn=?, title=?, author_id=?, publisher_id=?, category_id=?, published_year=?, edition=?, pages=?, language=?, total_copies=?, available_copies=?, shelf_location=?, status=? WHERE book_id=?`,
            [isbn, title, author_id || null, publisher_id || null, category_id || null, published_year, edition, pages, language, total_copies, available_copies, shelf_location, status, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Book not found' });
        res.json({ message: 'Book updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM books WHERE book_id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Book not found' });
        res.json({ message: 'Book deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/search/:query', async (req, res) => {
    try {
        const q = `%${req.params.query}%`;
        const [rows] = await db.query(`
            SELECT b.*, 
                   CONCAT(a.first_name, ' ', a.last_name) AS author_name,
                   c.name AS category_name
            FROM books b
            LEFT JOIN authors a ON b.author_id = a.author_id
            LEFT JOIN categories c ON b.category_id = c.category_id
            WHERE b.title LIKE ? OR b.isbn LIKE ? OR CONCAT(a.first_name, ' ', a.last_name) LIKE ? OR c.name LIKE ?
            ORDER BY b.title
        `, [q, q, q, q]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
