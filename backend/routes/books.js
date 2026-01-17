const express = require('express');
const router = express.Router();
const auth = require('./auth').authorize;

// --- Helper function for ISBN generation ---
function generateISBN() {
    // Generate a simple ISBN-like string: 978-X-XX-XXXXXX-X
    const group = Math.floor(Math.random() * 9) + 1; // 1-9
    const publisher = Math.floor(Math.random() * 90) + 10; // 10-99
    const title = Math.floor(Math.random() * 900000) + 100000; // 100000-999999
    const check = Math.floor(Math.random() * 9); // 0-9
    return `978-${group}-${publisher}-${title}-${check}`;
}

// ===================================
// ADMIN CRUD Operations for Books
// ===================================

// @route   POST api/books/admin
// @desc    Add a new book (Admin Only)
router.post('/admin', auth(['admin']), async (req, res) => {
    const { BOOK_ID, TITLE, AUTHOR_ID, PUBLISHER_ID, DEPT_ID } = req.body;
    const pool = req.pool;
    const ISBN = generateISBN(); // Auto-generate ISBN

    try {
        const query = `
            INSERT INTO BOOKS (BOOK_ID, ISBN, TITLE, AUTHOR_ID, PUBLISHER_ID, DEPT_ID)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        await pool.query(query, [BOOK_ID, ISBN, TITLE, AUTHOR_ID, PUBLISHER_ID, DEPT_ID]);
        res.json({ msg: 'Book added successfully', ISBN });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while adding book');
    }
});

// @route   DELETE api/books/admin/:book_id
// @desc    Delete a book (Admin Only)
router.delete('/admin/:book_id', auth(['admin']), async (req, res) => {
    const pool = req.pool;
    try {
        // First, check if the book is currently borrowed (has active transactions)
        const [active] = await pool.query(
            'SELECT COUNT(*) AS count FROM TRANSACTION WHERE BOOK_ID = ? AND RETURN_DATE IS NULL',
            [req.params.book_id]
        );
        
        if (active[0].count > 0) {
            return res.status(400).json({ msg: 'Cannot delete book: currently borrowed' });
        }
        
        // Delete related transactions history first (optional, but safer)
        await pool.query('DELETE FROM TRANSACTION WHERE BOOK_ID = ?', [req.params.book_id]);
        
        // Then delete the book
        const [result] = await pool.query('DELETE FROM BOOKS WHERE BOOK_ID = ?', [req.params.book_id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'Book not found' });
        }
        
        res.json({ msg: 'Book deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while deleting book');
    }
});

// @route   PUT api/books/admin/:book_id
// @desc    Update a book (Admin Only)
router.put('/admin/:book_id', auth(['admin']), async (req, res) => {
    const { TITLE, AUTHOR_ID, PUBLISHER_ID, DEPT_ID } = req.body;
    const pool = req.pool;
    
    // Only update specified fields
    let setClauses = [];
    let values = [];
    if (TITLE) { setClauses.push('TITLE = ?'); values.push(TITLE); }
    if (AUTHOR_ID) { setClauses.push('AUTHOR_ID = ?'); values.push(AUTHOR_ID); }
    if (PUBLISHER_ID) { setClauses.push('PUBLISHER_ID = ?'); values.push(PUBLISHER_ID); }
    if (DEPT_ID) { setClauses.push('DEPT_ID = ?'); values.push(DEPT_ID); }

    if (setClauses.length === 0) {
        return res.status(400).json({ msg: 'No fields provided for update' });
    }

    values.push(req.params.book_id); // The book_id for the WHERE clause
    const query = `UPDATE BOOKS SET ${setClauses.join(', ')} WHERE BOOK_ID = ?`;

    try {
        const [result] = await pool.query(query, values);
        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'Book not found' });
        }
        res.json({ msg: 'Book updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while updating book');
    }
});

// @route   GET api/books/admin/borrowed
// @desc    List all currently borrowed books across all users (Admin Only)
router.get('/admin/borrowed', auth(['admin']), async (req, res) => {
    const pool = req.pool;
    try {
        const query = `
            SELECT 
                T.TRANS_ID,
                B.BOOK_ID,
                B.TITLE AS BookTitle,
                LB.BRW_ID,
                LB.NAME AS BorrowerName,
                T.BORROW_DATE,
                T.DUE_DATE
            FROM TRANSACTION T
            JOIN BOOKS B ON T.BOOK_ID = B.BOOK_ID
            JOIN LIBRARY_BORROWER LB ON T.BRW_ID = LB.BRW_ID
            WHERE T.RETURN_DATE IS NULL
            ORDER BY T.BORROW_DATE DESC;
        `;
        const [books] = await pool.query(query);
        res.json(books);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// ===================================
// USER/ALL Operations
// ===================================

// @route   GET api/books
// @desc    List all books (Available to Admin/User)
router.get('/', auth(), async (req, res) => {
    const pool = req.pool;
    try {
        const query = `
            SELECT 
                B.BOOK_ID, B.ISBN, B.TITLE, 
                A.AUTHOR_NAME, P.PUBLISHER_NAME, D.DEPT_NAME,
                (SELECT COUNT(*) FROM TRANSACTION T WHERE T.BOOK_ID = B.BOOK_ID AND T.RETURN_DATE IS NULL) AS is_borrowed_count
            FROM BOOKS B
            JOIN AUTHOR A ON B.AUTHOR_ID = A.AUTHOR_ID
            JOIN PUBLISHER P ON B.PUBLISHER_ID = P.PUBLISHER_ID
            JOIN DEPARTMENT D ON B.DEPT_ID = D.DEPT_ID
            ORDER BY B.TITLE;
        `;
        const [books] = await pool.query(query);
        // The is_borrowed_count can be used to determine availability. 
        // For 'latest books', a simple ORDER BY could be used.
        res.json(books);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// ------------------------------------
// --- VVV THIS IS THE NEW ROUTE VVV ---
// ------------------------------------
// @route   GET api/books/search
// @desc    Search for books by title, author, or publisher (Live Search)
router.get('/search', auth(), async (req, res) => {
    const { q } = req.query; // Get search term from URL (e.g., /search?q=hobbit)
    const pool = req.pool;

    // We allow an empty query for the live search, just return no results.
    if (!q) {
        return res.json([]);
    }

    try {
        // Add wildcards to the search query
        const searchQuery = `%${q}%`;

        const query = `
            SELECT 
                B.BOOK_ID, B.ISBN, B.TITLE, 
                A.AUTHOR_NAME, P.PUBLISHER_NAME, D.DEPT_NAME,
                (SELECT COUNT(*) FROM TRANSACTION T WHERE T.BOOK_ID = B.BOOK_ID AND T.RETURN_DATE IS NULL) AS is_borrowed_count
            FROM BOOKS B
            JOIN AUTHOR A ON B.AUTHOR_ID = A.AUTHOR_ID
            JOIN PUBLISHER P ON B.PUBLISHER_ID = P.PUBLISHER_ID
            JOIN DEPARTMENT D ON B.DEPT_ID = D.DEPT_ID
            WHERE 
                B.TITLE LIKE ? OR
                A.AUTHOR_NAME LIKE ? OR
                P.PUBLISHER_NAME LIKE ?
            ORDER BY B.TITLE
            LIMIT 5; -- Limit results for a clean dropdown
        `;

        // Pass the search query three times (for TITLE, AUTHOR_NAME, and PUBLISHER_NAME)
        const [books] = await pool.query(query, [searchQuery, searchQuery, searchQuery]);
        
        res.json(books);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});
// ------------------------------------
// --- ^^^ END OF NEW ROUTE ^^^ ---
// ------------------------------------


// ===================================
// USER Actions (Borrow/Return)
// ===================================

// @route   POST api/books/borrow/:book_id
// @desc    Borrow a book (User Only) - **Saves current date**
router.post('/borrow/:book_id', auth(['user']), async (req, res) => {
    const { brw_id, username } = req.user; // Get user info from token
    const book_id = req.params.book_id;
    const pool = req.pool;
    const borrowDate = new Date().toISOString().split('T')[0]; // Current date
    
    // Set due date to 7 days from now
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);
    const dueDateString = dueDate.toISOString().split('T')[0];
    
    try {
        // 1. Check if the book is already currently borrowed by anyone
        const [isBorrowed] = await pool.query(
            'SELECT COUNT(*) AS count FROM TRANSACTION WHERE BOOK_ID = ? AND RETURN_DATE IS NULL',
            [book_id]
        );

        if (isBorrowed[0].count > 0) {
            return res.status(400).json({ msg: 'Book is currently unavailable' });
        }
        
        // 2. Insert new transaction
        const query = `
            INSERT INTO TRANSACTION (BRW_ID, BOOK_ID, BORROW_DATE, DUE_DATE, AUTHED_BY)
            VALUES (?, ?, ?, ?, ?)
        `;
        await pool.query(query, [brw_id, book_id, borrowDate, dueDateString, username]);
        
        res.json({ 
            msg: `Book ${book_id} borrowed successfully on ${borrowDate}. Due date: ${dueDateString}.`,
            borrowDate,
            dueDate: dueDateString
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while borrowing book');
    }
});


// @route   GET api/books/borrower
// @desc    List books borrowed by the logged-in user (User Only)
router.get('/borrower', auth(['user']), async (req, res) => {
    const { brw_id } = req.user;
    const pool = req.pool;
    
    try {
        const query = `
            SELECT 
                T.TRANS_ID,
                B.BOOK_ID, 
                B.TITLE, 
                T.BORROW_DATE, 
                T.DUE_DATE
            FROM TRANSACTION T
            JOIN BOOKS B ON T.BOOK_ID = B.BOOK_ID
            WHERE T.BRW_ID = ? AND T.RETURN_DATE IS NULL
            ORDER BY T.BORROW_DATE DESC;
        `;
        const [books] = await pool.query(query, [brw_id]);
        res.json(books);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST api/books/return/:trans_id
// @desc    Return a book (User Only)
router.post('/return/:trans_id', auth(['user']), async (req, res) => {
    const trans_id = req.params.trans_id;
    const { brw_id } = req.user;
    const pool = req.pool;
    const returnDate = new Date().toISOString().split('T')[0];
    
    try {
        // Ensure the transaction belongs to the logged-in user and is not already returned
        const [check] = await pool.query(
            'SELECT * FROM TRANSACTION WHERE TRANS_ID = ? AND BRW_ID = ? AND RETURN_DATE IS NULL',
            [trans_id, brw_id]
        );

        if (check.length === 0) {
            return res.status(404).json({ msg: 'Active transaction not found for this user/book' });
        }

        const query = `
            UPDATE TRANSACTION SET RETURN_DATE = ?
            WHERE TRANS_ID = ? AND BRW_ID = ?
        `;
        await pool.query(query, [returnDate, trans_id, brw_id]);
        
        res.json({ msg: `Book successfully returned on ${returnDate}.` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while returning book');
    }
});

module.exports = router;

