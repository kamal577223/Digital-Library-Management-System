const express = require('express');
const router = express.Router();
// Import the authorization middleware from auth.js
const auth = require('./auth').authorize;

// ------------------------------------
// (Admin Only) Create new publisher
// ------------------------------------
// @route   POST api/publishers
// @desc    Add a new Publisher
router.post('/', auth(['admin']), async (req, res) => {
    const { PUBLISHER_ID, PUBLISHER_NAME, PUBLISHER_ADDRESS } = req.body;
    const pool = req.pool;
    
    // Basic validation
    if (!PUBLISHER_ID || !PUBLISHER_NAME) {
        return res.status(400).json({ msg: 'Please provide both a Publisher ID and Name' });
    }

    try {
        const query = 'INSERT INTO PUBLISHER (PUBLISHER_ID, PUBLISHER_NAME, PUBLISHER_ADDRESS) VALUES (?, ?, ?)';
        await pool.query(query, [PUBLISHER_ID, PUBLISHER_NAME, PUBLISHER_ADDRESS]);
        res.status(201).json({ msg: 'Publisher added successfully' });
    } catch (err) {
        console.error(err.message);
        // Check for duplicate primary key
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ msg: 'Publisher ID already exists' });
        }
        res.status(500).send('Server error while adding publisher');
    }
});

// ------------------------------------
// (User & Admin) Get all publishers
// ------------------------------------
// @route   GET api/publishers
// @desc    List all Publishers (available to admin and user)
router.get('/', auth(), async (req, res) => {
    const pool = req.pool;
    try {
        const [publishers] = await pool.query('SELECT PUBLISHER_ID, PUBLISHER_NAME, PUBLISHER_ADDRESS FROM PUBLISHER ORDER BY PUBLISHER_NAME');
        res.json(publishers);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// ------------------------------------
// (Admin Only) Update a publisher
// ------------------------------------
// @route   PUT api/publishers/:id
// @desc    Update a Publisher
router.put('/:publisher_id', auth(['admin']), async (req, res) => {
    const { PUBLISHER_NAME, PUBLISHER_ADDRESS } = req.body;
    const { publisher_id } = req.params;
    const pool = req.pool;

    // Check if fields to update are provided
    if (!PUBLISHER_NAME && !PUBLISHER_ADDRESS) {
        return res.status(400).json({ msg: 'No fields provided for update' });
    }

    try {
        const query = 'UPDATE PUBLISHER SET PUBLISHER_NAME = ?, PUBLISHER_ADDRESS = ? WHERE PUBLISHER_ID = ?';
        const [result] = await pool.query(query, [PUBLISHER_NAME, PUBLISHER_ADDRESS, publisher_id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'Publisher not found' });
        }
        res.json({ msg: 'Publisher updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while updating publisher');
    }
});

// ------------------------------------
// (Admin Only) Delete a publisher
// ------------------------------------
// @route   DELETE api/publishers/:id
// @desc    Delete a Publisher
router.delete('/:publisher_id', auth(['admin']), async (req, res) => {
    const { publisher_id } = req.params;
    const pool = req.pool;

    try {
        // IMPORTANT: Check if this publisher is linked to any books
        const [books] = await pool.query('SELECT COUNT(*) AS count FROM BOOKS WHERE PUBLISHER_ID = ?', [publisher_id]);
        
        if (books[0].count > 0) {
            return res.status(400).json({ msg: 'Cannot delete publisher: Publisher is linked to existing books.' });
        }

        // If no books are linked, proceed with deletion
        const [result] = await pool.query('DELETE FROM PUBLISHER WHERE PUBLISHER_ID = ?', [publisher_id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'Publisher not found' });
        }
        res.json({ msg: 'Publisher deleted successfully' });
    } catch (err) {
        // Handle foreign key constraint errors if any (though we checked for books)
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
             return res.status(400).json({ msg: 'Cannot delete publisher: Still referenced by other tables.' });
        }
        console.error(err.message);
        res.status(500).send('Server error while deleting publisher');
    }
});

module.exports = router;