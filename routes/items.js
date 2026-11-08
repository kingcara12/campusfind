const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');
const { handleUpload } = require('../middleware/upload');
const { findMatchesForLost, findMatchesForFound } = require('../services/matching');

function cleanupFile(req) {

    if (req.file && req.file.path) {
        fs.unlink(req.file.path, (err) => {
            if (err) console.error('Failed to clean up orphan file:', err);
        });
    }
}

const commonItemValidations = [
    body('item_name')
        .trim()
        .notEmpty()
        .withMessage('Item name is required.')
        .isLength({ max: 100 })
        .withMessage('Item name cannot exceed 100 characters.'),

    body('description')
        .optional({ values: 'falsy' })
        .trim(),

    body('category_id')
        .notEmpty()
        .withMessage('Category ID is required.')
        .isInt({ min: 1 })
        .withMessage('Invalid category ID.')
        .custom(async (value) => {
            const [rows] = await pool.query('SELECT category_id FROM Categories WHERE category_id = ?', [value]);
            if (rows.length === 0) {
                throw new Error('Category does not exist.');
            }
            return true;
        }),

    body('location_id')
        .notEmpty()
        .withMessage('Location ID is required.')
        .isInt({ min: 1 })
        .withMessage('Invalid location ID.')
        .custom(async (value) => {
            const [rows] = await pool.query('SELECT location_id FROM Locations WHERE location_id = ?', [value]);
            if (rows.length === 0) {
                throw new Error('Location does not exist.');
            }
            return true;
        })
];



router.post(
    '/lost-items',
    requireLogin,
    handleUpload('photo'),
    [
        ...commonItemValidations,
        body('date_lost')
            .notEmpty()
            .withMessage('Date lost is required.')
            .isISO8601()
            .withMessage('Invalid date format (use YYYY-MM-DD).')
            .custom((value) => {
                const inputDate = new Date(value);
                const today = new Date();
                today.setHours(23, 59, 59, 999);
                if (inputDate > today) {
                    throw new Error('Date lost cannot be in the future.');
                }
                return true;
            })
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            cleanupFile(req);
            return res.status(400).json({
                error: true,
                msg: 'Validation failed.',
                errors: errors.array().map(e => e.msg)
            });
        }

        const { item_name, description, category_id, location_id, date_lost } = req.body;
        const user_id = req.session.user_id;
        const photo_path = req.file ? `/uploads/${req.file.filename}` : null;

        try {
            const [result] = await pool.query(
                `INSERT INTO Lost_Items (user_id, category_id, location_id, item_name, description, date_lost, status, photo_path)
                 VALUES (?, ?, ?, ?, ?, ?, 'Lost', ?)`,
                [user_id, category_id, location_id, item_name, description || null, date_lost, photo_path]
            );

            const newId = result.insertId;
            try {
                await findMatchesForLost(newId);
            } catch (matchErr) {
                console.error('Error running findMatchesForLost:', matchErr);
            }

            return res.status(201).json({
                error: false,
                msg: 'Lost item reported successfully.',
                lost_id: newId
            });
        } catch (err) {
            cleanupFile(req);
            console.error('Create lost item error:', err);
            return res.status(500).json({ error: true, msg: 'Internal server error.' });
        }
    }
);

router.post(
    '/found-items',
    requireLogin,
    handleUpload('photo'),
    [
        ...commonItemValidations,
        body('date_found')
            .notEmpty()
            .withMessage('Date found is required.')
            .isISO8601()
            .withMessage('Invalid date format (use YYYY-MM-DD).')
            .custom((value) => {
                const inputDate = new Date(value);
                const today = new Date();
                today.setHours(23, 59, 59, 999);
                if (inputDate > today) {
                    throw new Error('Date found cannot be in the future.');
                }
                return true;
            }),
        body('private_detail')
            .optional({ values: 'falsy' })
            .trim()
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            cleanupFile(req);
            return res.status(400).json({
                error: true,
                msg: 'Validation failed.',
                errors: errors.array().map(e => e.msg)
            });
        }

        const { item_name, description, private_detail, category_id, location_id, date_found } = req.body;
        const user_id = req.session.user_id;
        const photo_path = req.file ? `/uploads/${req.file.filename}` : null;

        try {
            const [result] = await pool.query(
                `INSERT INTO Found_Items (user_id, category_id, location_id, item_name, description, private_detail, date_found, status, photo_path)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'Found', ?)`,
                [user_id, category_id, location_id, item_name, description || null, private_detail || null, date_found, photo_path]
            );

            const newId = result.insertId;
            try {
                await findMatchesForFound(newId);
            } catch (matchErr) {
                console.error('Error running findMatchesForFound:', matchErr);
            }

            return res.status(201).json({
                error: false,
                msg: 'Found item reported successfully.',
                found_id: newId
            });
        } catch (err) {
            cleanupFile(req);
            console.error('Create found item error:', err);
            return res.status(500).json({ error: true, msg: 'Internal server error.' });
        }
    }
);

/**
 * Build a WHERE clause and params array for item search queries
 */
function buildSearchConditions(query, tableAlias = 'li') {
    const conditions = [];
    const params = [];
    let limit = null;
    if (query.limit) {
        const parsed = parseInt(query.limit, 10);
        if (!isNaN(parsed) && parsed > 0) {
            limit = Math.min(parsed, 12);
        }
    }

    // q: search in item_name and description
    if (query.q && query.q.trim()) {
        const searchTerm = `%${query.q.trim()}%`;
        conditions.push(`(${tableAlias}.item_name LIKE ? OR ${tableAlias}.description LIKE ?)`);
        params.push(searchTerm, searchTerm);
    }

    // category_id
    if (query.category_id) {
        const catId = parseInt(query.category_id, 10);
        if (!isNaN(catId)) {
            conditions.push(`${tableAlias}.category_id = ?`);
            params.push(catId);
        }
    }

    // location_id
    if (query.location_id) {
        const locId = parseInt(query.location_id, 10);
        if (!isNaN(locId)) {
            conditions.push(`${tableAlias}.location_id = ?`);
            params.push(locId);
        }
    }

    // date (date_lost or date_found)
    if (query.date) {
        // Validate date format
        if (/^\d{4}-\d{2}-\d{2}$/.test(query.date)) {
            const dateField = tableAlias === 'li' ? 'date_lost' : 'date_found';
            conditions.push(`${tableAlias}.${dateField} = ?`);
            params.push(query.date);
        }
    }

    // status
    if (query.status) {
        conditions.push(`${tableAlias}.status = ?`);
        params.push(query.status);
    }

    return { conditions, params, limit };
}

/**
 * GET /api/lost-items
 * Public endpoint to list lost items with optional filters
 */
router.get('/lost-items', async (req, res) => {
    try {
        const { conditions, params, limit } = buildSearchConditions(req.query, 'li');

        let sql = `
            SELECT
                li.lost_id,
                li.item_name,
                li.description,
                li.date_lost,
                li.status,
                li.photo_path,
                li.created_at,
                c.name AS category_name,
                l.location_name
            FROM Lost_Items li
            LEFT JOIN Categories c ON li.category_id = c.category_id
            LEFT JOIN Locations l ON li.location_id = l.location_id
        `;

        if (conditions.length > 0) {
            sql += ` WHERE ${conditions.join(' AND ')}`;
        }

        sql += ` ORDER BY li.created_at DESC`;
        if (limit) {
            sql += ` LIMIT ${limit}`;
        }

        const [rows] = await pool.query(sql, params);

        return res.json({ error: false, items: rows });
    } catch (err) {
        console.error('List lost items error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

/**
 * GET /api/found-items
 * Public endpoint to list found items with optional filters
 */
router.get('/found-items', async (req, res) => {
    try {
        const { conditions, params, limit } = buildSearchConditions(req.query, 'fi');

        let sql = `
            SELECT
                fi.found_id,
                fi.item_name,
                fi.description,
                fi.date_found,
                fi.status,
                fi.photo_path,
                fi.created_at,
                c.name AS category_name,
                l.location_name
            FROM Found_Items fi
            LEFT JOIN Categories c ON fi.category_id = c.category_id
            LEFT JOIN Locations l ON fi.location_id = l.location_id
        `;

        if (conditions.length > 0) {
            sql += ` WHERE ${conditions.join(' AND ')}`;
        }

        sql += ` ORDER BY fi.created_at DESC`;
        if (limit) {
            sql += ` LIMIT ${limit}`;
        }

        const [rows] = await pool.query(sql, params);

        return res.json({ error: false, items: rows });
    } catch (err) {
        console.error('List found items error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

/**
 * GET /api/lost-items/:id
 * Public endpoint to get a single lost item by ID
 */
router.get('/lost-items/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(404).json({ error: true, msg: 'Lost item not found.' });
        }

        const [rows] = await pool.query(
            `SELECT
                li.lost_id,
                li.item_name,
                li.description,
                li.date_lost,
                li.status,
                li.photo_path,
                li.created_at,
                c.name AS category_name,
                l.location_name
            FROM Lost_Items li
            LEFT JOIN Categories c ON li.category_id = c.category_id
            LEFT JOIN Locations l ON li.location_id = l.location_id
            WHERE li.lost_id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: true, msg: 'Lost item not found.' });
        }

        return res.json({ error: false, item: rows[0] });
    } catch (err) {
        console.error('Get lost item error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

/**
 * GET /api/found-items/:id
 * Public endpoint to get a single found item by ID
 */
router.get('/found-items/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(404).json({ error: true, msg: 'Found item not found.' });
        }

        const [rows] = await pool.query(
            `SELECT
                fi.found_id,
                fi.item_name,
                fi.description,
                fi.date_found,
                fi.status,
                fi.photo_path,
                fi.created_at,
                c.name AS category_name,
                l.location_name
            FROM Found_Items fi
            LEFT JOIN Categories c ON fi.category_id = c.category_id
            LEFT JOIN Locations l ON fi.location_id = l.location_id
            WHERE fi.found_id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: true, msg: 'Found item not found.' });
        }

        return res.json({ error: false, item: rows[0] });
    } catch (err) {
        console.error('Get found item error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

/**
 * GET /api/users/me/reports
 * Returns the logged-in user's own lost and found reports
 * Requires authentication
 */
router.get('/users/me/reports', requireLogin, async (req, res) => {
    const userId = req.session.user_id;

    try {
        // Fetch user's lost items
        const [lostRows] = await pool.query(
            `SELECT
                li.lost_id,
                li.item_name,
                li.date_lost AS date,
                li.status,
                li.photo_path,
                li.created_at,
                c.name AS category_name,
                l.location_name
            FROM Lost_Items li
            LEFT JOIN Categories c ON li.category_id = c.category_id
            LEFT JOIN Locations l ON li.location_id = l.location_id
            WHERE li.user_id = ?
            ORDER BY li.created_at DESC`,
            [userId]
        );

        // Fetch user's found items (include private_detail for own reports)
        const [foundRows] = await pool.query(
            `SELECT
                fi.found_id,
                fi.item_name,
                fi.date_found AS date,
                fi.status,
                fi.photo_path,
                fi.created_at,
                fi.private_detail,
                c.name AS category_name,
                l.location_name
            FROM Found_Items fi
            LEFT JOIN Categories c ON fi.category_id = c.category_id
            LEFT JOIN Locations l ON fi.location_id = l.location_id
            WHERE fi.user_id = ?
            ORDER BY fi.created_at DESC`,
            [userId]
        );

        return res.json({
            error: false,
            lost: lostRows,
            found: foundRows
        });
    } catch (err) {
        console.error('Get user reports error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

router.all('/*splat', (req, res, next) => next());

module.exports = router;
