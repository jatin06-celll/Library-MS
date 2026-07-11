const express = require('express');
const router = express.Router();
const db = require('../config/databasePool');

// saare members lao sorted by name
router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM members ORDER BY last_name, first_name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ek member ki details id se
router.get('/:id', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM members WHERE member_id = $1', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Member not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// naya member add karo library mein
router.post('/', async (req, res) => {
    try {
        const { first_name, last_name, email, phone, address, membership_type } = req.body;
        const { rows } = await db.query(
            `INSERT INTO members (first_name, last_name, email, phone, address, membership_type) VALUES ($1, $2, $3, $4, $5, $6) RETURNING member_id`,
            [first_name, last_name, email, phone, address, membership_type || 'standard']
        );
        res.status(201).json({ message: 'Member added', member_id: rows[0].member_id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// member ki details update karo
router.put('/:id', async (req, res) => {
    try {
        const { first_name, last_name, email, phone, address, membership_type, status } = req.body;
        const result = await db.query(
            `UPDATE members SET first_name=$1, last_name=$2, email=$3, phone=$4, address=$5, membership_type=$6, status=$7 WHERE member_id=$8`,
            [first_name, last_name, email, phone, address, membership_type, status, req.params.id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Member not found' });
        res.json({ message: 'Member updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// member delete karo
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM members WHERE member_id = $1', [req.params.id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Member not found' });
        res.json({ message: 'Member deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
