const express = require('express');
const router = express.Router();
// Import the authorization middleware from auth.js
const auth = require('./auth').authorize;

// ------------------------------------
// (Admin Only) Create new author
// ------------------------------------
// @route   POST api/authors
// @desc    Add a new Author
router.post('/', auth(['admin']), async (req, res) => {
    const { AUTHOR_ID, AUTHOR_NAME, AUTHOR_ADDRESS } = req.body;
    const pool = req.pool;
    
    // Basic validation
    if (!AUTHOR_ID || !AUTHOR_NAME) {
        return res.status(400).json({ msg: 'Please provide both an Author ID and Name' });
    }

    try {
        const query = 'INSERT INTO AUTHOR (AUTHOR_ID, AUTHOR_NAME, AUTHOR_ADDRESS) VALUES (?, ?, ?)';
        await pool.query(query, [AUTHOR_ID, AUTHOR_NAME, AUTHOR_ADDRESS]);
        res.status(201).json({ msg: 'Author added successfully' });
    } catch (err) {
        console.error(err.message);
        // Check for duplicate primary key
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ msg: 'Author ID already exists' });
        }
        res.status(500).send('Server error while adding author');
    }
});

// ------------------------------------
// (User & Admin) Get all authors
// ------------------------------------
// @route   GET api/authors
// @desc    List all Authors (available to admin and user)
router.get('/', auth(), async (req, res) => {
    const pool = req.pool;
    try {
        const [authors] = await pool.query('SELECT AUTHOR_ID, AUTHOR_NAME, AUTHOR_ADDRESS FROM AUTHOR ORDER BY AUTHOR_NAME');
        res.json(authors);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// ------------------------------------
// (Admin Only) Update an author
// ------------------------------------
// @route   PUT api/authors/:id
// @desc    Update an Author
router.put('/:author_id', auth(['admin']), async (req, res) => {
    const { AUTHOR_NAME, AUTHOR_ADDRESS } = req.body;
    const { author_id } = req.params;
    const pool = req.pool;

    // Check if fields to update are provided
    if (!AUTHOR_NAME && !AUTHOR_ADDRESS) {
        return res.status(400).json({ msg: 'No fields provided for update' });
    }

    try {
        const query = 'UPDATE AUTHOR SET AUTHOR_NAME = ?, AUTHOR_ADDRESS = ? WHERE AUTHOR_ID = ?';
        // Use provided values or keep existing (using COALESCE or ISNULL might be safer,
        // but for a simple update, we'll assume both fields are sent)
        const [result] = await pool.query(query, [AUTHOR_NAME, AUTHOR_ADDRESS, author_id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'Author not found' });
        }
        res.json({ msg: 'Author updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while updating author');
    }
});

// ------------------------------------
// (Admin Only) Delete an author
// ------------------------------------
// @route   DELETE api/authors/:id
// @desc    Delete an Author
router.delete('/:author_id', auth(['admin']), async (req, res) => {
    const { author_id } = req.params;
    const pool = req.pool;

    try {
        // IMPORTANT: Check if this author is linked to any books
        const [books] = await pool.query('SELECT COUNT(*) AS count FROM BOOKS WHERE AUTHOR_ID = ?', [author_id]);
        
        if (books[0].count > 0) {
            return res.status(400).json({ msg: 'Cannot delete author: Author is linked to existing books.' });
        }

        // If no books are linked, proceed with deletion
        const [result] = await pool.query('DELETE FROM AUTHOR WHERE AUTHOR_ID = ?', [author_id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'Author not found' });
        }
        res.json({ msg: 'Author deleted successfully' });
    } catch (err) {
        // Handle foreign key constraint errors if any (though we checked for books)
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
             return res.status(400).json({ msg: 'Cannot delete author: Still referenced by other tables.' });
        }
        console.error(err.message);
        res.status(500).send('Server error while deleting author');
    }
});

module.exports = router;