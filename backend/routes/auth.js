const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); // For hashing passwords
const jwt = require('jsonwebtoken');

// --- Authorization Middleware (No Change) ---
const authorize = (roles = []) => {
    if (typeof roles === 'string') {
        roles = [roles];
    }
    return (req, res, next) => {
        const token = req.header('x-auth-token');
        if (!token) {
            return res.status(401).json({ msg: 'No token, authorization denied' });
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded.user;
            if (roles.length && !roles.includes(req.user.role)) {
                return res.status(403).json({ msg: 'Access denied' });
            }
            next();
        } catch (e) {
            res.status(401).json({ msg: 'Token is not valid' });
        }
    };
};
router.authorize = authorize;


// --- (UPDATED) Login Route ---
// @route   POST api/auth/login
// @desc    Authenticate user & get token (now uses bcrypt)
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const pool = req.pool;

    try {
        const [users] = await pool.query('SELECT * FROM LOGIN WHERE USERNAME = ?', [username]);
        if (users.length === 0) {
            return res.status(400).json({ msg: 'User not found' });
        }
        
        const user = users[0];
        
        // **UPGRADE:** Compare hashed password
        const isMatch = await bcrypt.compare(password, user.PASSWORD_HASH);
        
        if (!isMatch) {
            return res.status(400).json({ msg: 'Credentials mismatch' });
        }

        // Generate JWT
        const payload = {
            user: {
                id: user.USER_ID,
                username: user.USERNAME,
                role: user.ROLE,
                brw_id: user.BRW_ID
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, role: user.ROLE, username: user.USERNAME });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});


// --- (NEW) Register Route ---
// @route   POST api/auth/register
// @desc    Register a new user
router.post('/register', async (req, res) => {
    const { username, password, name, address, phone } = req.body;
    const pool = req.pool;

    // --- Validation ---
    if (!username || !password || !name) {
        return res.status(400).json({ msg: 'Please provide username, password, and your name.' });
    }

    let connection;
    try {
        connection = await pool.getConnection(); // Get a connection for transaction
        await connection.beginTransaction(); // Start transaction

        // 1. Check if username already exists
        const [existing] = await connection.query('SELECT USER_ID FROM LOGIN WHERE USERNAME = ?', [username]);
        if (existing.length > 0) {
            await connection.rollback(); // Cancel transaction
            connection.release();
            return res.status(400).json({ msg: 'Username already taken' });
        }

        // 2. Create the new Borrower ID (e.g., 'B0002')
        // This is a simple way; a more robust way would be an auto-incrementing number
        const [lastBorrower] = await connection.query('SELECT BRW_ID FROM LIBRARY_BORROWER ORDER BY BRW_ID DESC LIMIT 1');
        let newBrwId = 'B0001'; // Default if table is empty
        if (lastBorrower.length > 0) {
            const lastIdNum = parseInt(lastBorrower[0].BRW_ID.substring(1));
            newBrwId = 'B' + String(lastIdNum + 1).padStart(4, '0');
        }

        // 3. Insert into LIBRARY_BORROWER
        await connection.query(
            'INSERT INTO LIBRARY_BORROWER (BRW_ID, NAME, ADDRESS, PHONE) VALUES (?, ?, ?, ?)',
            [newBrwId, name, address, phone]
        );

        // 4. Hash the password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // 5. Insert into LOGIN
        await connection.query(
            'INSERT INTO LOGIN (USERNAME, PASSWORD_HASH, ROLE, BRW_ID) VALUES (?, ?, ?, ?)',
            [username, passwordHash, 'user', newBrwId]
        );

        // 6. If all good, commit the transaction
        await connection.commit();
        
        res.status(201).json({ msg: 'User registered successfully!' });

    } catch (err) {
        // If anything fails, roll back
        if (connection) await connection.rollback();
        console.error(err.message);
        res.status(500).send('Server error');
    } finally {
        // Always release the connection
        if (connection) connection.release();
    }
});

module.exports = router;