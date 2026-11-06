const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

module.exports = function(app) {
    // Register User: POST /api/auth/register
    app.post('/api/auth/register', [
    body('full_name').trim().notEmpty().withMessage('Full name is required.').isLength({ max: 100 }),
    body('email').trim().notEmpty().withMessage('Email is required.').isEmail().withMessage('Valid email required.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
    body('user_type').notEmpty().withMessage('User type is required.').isIn(['student', 'faculty', 'staff']).withMessage('Invalid user type.')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, msg: 'Validation failed.', errors: errors.array().map(e => e.msg) });
    }

    const { full_name, email, password, user_type } = req.body;

    try {
        const [existing] = await pool.query('SELECT user_id FROM Users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ error: true, msg: 'Email is already registered.' });
        }

        const password_hash = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO Users (full_name, email, password_hash, role, user_type) VALUES (?, ?, ?, ?, ?)',
            [full_name, email, password_hash, 'user', user_type]
        );

        const [newUser] = await pool.query(
            'SELECT user_id, full_name, email, role, user_type, created_at FROM Users WHERE user_id = ?',
            [result.insertId]
        );

        return res.status(201).json({ error: false, msg: 'Registration successful.', user: newUser[0] });
    } catch (err) {
        console.error('Registration error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

// Login User: POST /api/auth/login
    app.post('/api/auth/login', [
    body('email').trim().notEmpty().withMessage('Email is required.').isEmail(),
    body('password').notEmpty().withMessage('Password is required.')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, msg: 'Validation failed.', errors: errors.array().map(e => e.msg) });
    }

    const { email, password } = req.body;

    try {
        const [users] = await pool.query(
            'SELECT user_id, full_name, email, password_hash, role, user_type FROM Users WHERE email = ?',
            [email]
        );

        if (users.length === 0 || !(await bcrypt.compare(password, users[0].password_hash))) {
            return res.status(401).json({ error: true, msg: 'Invalid email or password.' });
        }

        const user = users[0];
        req.session.user_id = user.user_id;
        req.session.full_name = user.full_name;
        req.session.role = user.role;
        req.session.user_type = user.user_type;

        const { password_hash, ...safeUser } = user;
        return res.json({ error: false, msg: 'Login successful.', user: safeUser });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

// Logout User: POST /api/auth/logout
    app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ error: true, msg: 'Logout failed.' });
        }
        res.clearCookie('connect.sid');
        return res.json({ error: false, msg: 'Logout successful.' });
    });
});

// Get Current User: GET /api/users/me
    app.get('/api/users/me', async (req, res) => {
    if (!req.session || !req.session.user_id) {
        return res.status(401).json({ error: true, msg: 'Unauthorized.' });
    }

    try {
        const [users] = await pool.query(
            'SELECT user_id, full_name, email, role, user_type, created_at FROM Users WHERE user_id = ?',
            [req.session.user_id]
        );

        if (users.length === 0) {
            req.session.destroy();
            return res.status(401).json({ error: true, msg: 'User not found.' });
        }

        return res.json({ error: false, user: users[0] });
    } catch (err) {
        console.error('Get me error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

// Update User Profile: PUT /api/users/me
    app.put('/api/users/me', requireLogin, [
    body('full_name').trim().notEmpty().withMessage('Full name is required.').isLength({ max: 100 }).withMessage('Full name cannot exceed 100 characters.'),
    body('user_type').notEmpty().withMessage('User type is required.').isIn(['student', 'faculty', 'staff']).withMessage('Invalid user type.')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: true, msg: 'Validation failed.', errors: errors.array().map(e => e.msg) });
    }

    const { full_name, user_type } = req.body;
    const userId = req.session.user_id;

    try {
        await pool.query(
            'UPDATE Users SET full_name = ?, user_type = ? WHERE user_id = ?',
            [full_name, user_type, userId]
        );

        // Update session state
        req.session.full_name = full_name;
        req.session.user_type = user_type;

        const [users] = await pool.query(
            'SELECT user_id, full_name, email, role, user_type, created_at FROM Users WHERE user_id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: true, msg: 'User not found.' });
        }

        return res.json({ error: false, msg: 'Profile updated successfully.', user: users[0] });
    } catch (err) {
        console.error('Update profile error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});
};
