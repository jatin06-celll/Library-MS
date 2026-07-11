const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');

// saari books fetch karo with author, category, publisher ka naam
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query(`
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

// search karo books ko title, isbn, author ya category se
router.get('/search/:query', async (req, res) => {
    try {
        const q = `%${req.params.query}%`;
        const { rows } = await db.query(`
            SELECT b.*, 
                   CONCAT(a.first_name, ' ', a.last_name) AS author_name,
                   c.name AS category_name
            FROM books b
            LEFT JOIN authors a ON b.author_id = a.author_id
            LEFT JOIN categories c ON b.category_id = c.category_id
            WHERE b.title ILIKE $1 OR b.isbn ILIKE $2 OR CONCAT(a.first_name, ' ', a.last_name) ILIKE $3 OR c.name ILIKE $4
            ORDER BY b.title
        `, [q, q, q, q]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ek specific book fetch karo id se
router.get('/:id', async (req, res) => {
    try {
        const { rows } = await db.query(`
            SELECT b.*, 
                   CONCAT(a.first_name, ' ', a.last_name) AS author_name,
                   c.name AS category_name,
                   p.name AS publisher_name
            FROM books b
            LEFT JOIN authors a ON b.author_id = a.author_id
            LEFT JOIN categories c ON b.category_id = c.category_id
            LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
            WHERE b.book_id = $1
        `, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Book not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// nayi book add karo
router.post('/', async (req, res) => {
    try {
        const { isbn, title, author_id, publisher_id, category_id, published_year, edition, pages, language, total_copies, shelf_location } = req.body;
        const { rows } = await db.query(
            `INSERT INTO books (isbn, title, author_id, publisher_id, category_id, published_year, edition, pages, language, total_copies, available_copies, shelf_location)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING book_id`,
            [isbn, title, author_id || null, publisher_id || null, category_id || null, published_year, edition, pages, language || 'English', total_copies || 1, total_copies || 1, shelf_location]
        );
        res.status(201).json({ message: 'Book added', book_id: rows[0].book_id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// book ki details update karo
router.put('/:id', async (req, res) => {
    try {
        const { isbn, title, author_id, publisher_id, category_id, published_year, edition, pages, language, total_copies, available_copies, shelf_location, status } = req.body;
        const result = await db.query(
            `UPDATE books SET isbn=$1, title=$2, author_id=$3, publisher_id=$4, category_id=$5, published_year=$6, edition=$7, pages=$8, language=$9, total_copies=$10, available_copies=$11, shelf_location=$12, status=$13 WHERE book_id=$14`,
            [isbn, title, author_id || null, publisher_id || null, category_id || null, published_year, edition, pages, language, total_copies, available_copies, shelf_location, status, req.params.id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Book not found' });
        res.json({ message: 'Book updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// book delete karo id se
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM books WHERE book_id = $1', [req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Book not found' });
        res.json({ message: 'Book deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
