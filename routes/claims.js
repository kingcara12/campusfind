const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

const createClaimValidations = [
    body('found_id')
        .notEmpty()
        .withMessage('Found item ID is required.')
        .isInt({ min: 1 })
        .withMessage('Invalid found item ID.'),

    body('proof_description')
        .notEmpty()
        .withMessage('Proof description is required.')
        .isLength({ min: 10, max: 1000 })
        .withMessage('Proof description must be between 10 and 1000 characters.')
        .trim()
];

module.exports = function (app) {

    app.post(
        '/api/claims',
        requireLogin,
        createClaimValidations,
        async (req, res) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    error: true,
                    msg: 'Validation failed.',
                    errors: errors.array().map(e => e.msg)
                });
            }

            const { found_id, proof_description } = req.body;
            const claimant_id = req.session.user_id;

            let connection;
            try {
                connection = await pool.getConnection();
                await connection.beginTransaction();

                const [foundRows] = await connection.query(
                    `SELECT found_id, user_id, item_name, status 
                 FROM Found_Items 
                 WHERE found_id = ? 
                 FOR UPDATE`,
                    [found_id]
                );

                if (foundRows.length === 0) {
                    await connection.rollback();
                    return res.status(404).json({
                        error: true,
                        msg: 'Found item not found.'
                    });
                }

                const foundItem = foundRows[0];

                if (foundItem.status !== 'Found') {
                    await connection.rollback();
                    return res.status(409).json({
                        error: true,
                        msg: 'This item is not available to claim.'
                    });
                }

                if (foundItem.user_id === claimant_id) {
                    await connection.rollback();
                    return res.status(403).json({
                        error: true,
                        msg: 'You cannot claim an item you reported yourself.'
                    });
                }

                const [existingClaims] = await connection.query(
                    `SELECT claim_id FROM Claims 
                 WHERE found_id = ? AND claimant_id = ? AND status = 'Pending'`,
                    [found_id, claimant_id]
                );

                if (existingClaims.length > 0) {
                    await connection.rollback();
                    return res.status(409).json({
                        error: true,
                        msg: 'You already have a pending claim for this item.'
                    });
                }

                const [claimResult] = await connection.query(
                    `INSERT INTO Claims (found_id, claimant_id, status, proof_description)
                 VALUES (?, ?, 'Pending', ?)`,
                    [found_id, claimant_id, proof_description]
                );

                const claim_id = claimResult.insertId;

                await connection.query(
                    `UPDATE Found_Items SET status = 'Claim Pending' WHERE found_id = ?`,
                    [found_id]
                );

                const [adminRows] = await connection.query(
                    `SELECT user_id FROM Users WHERE role = 'admin'`
                );

                if (adminRows.length > 0) {
                    const notificationMessage = `New claim submitted for ${foundItem.item_name}`;
                    const notificationValues = adminRows.map(admin => [
                        admin.user_id,
                        notificationMessage,
                        'claim',
                        claim_id
                    ]);

                    await connection.query(
                        `INSERT INTO Notifications (user_id, message, type, related_id) VALUES ?`,
                        [notificationValues]
                    );
                }

                await connection.commit();

                return res.status(201).json({
                    error: false,
                    msg: 'Claim submitted successfully.',
                    claim_id: claim_id
                });

            } catch (err) {
                if (connection) {
                    try { await connection.rollback(); } catch (rbErr) { console.error('Rollback error:', rbErr); }
                }
                console.error('Create claim error:', err);
                return res.status(500).json({ error: true, msg: 'Internal server error.' });
            } finally {
                if (connection) connection.release();
            }
        }
    );

    /**
     * GET /api/claims/mine
     * Returns the logged-in user's claims
     * Requires authentication
     */
    app.get('/api/claims/mine', requireLogin, async (req, res) => {
        const claimantId = req.session.user_id;

        try {
            const [rows] = await pool.query(
                `SELECT
                c.claim_id,
                c.status,
                c.proof_description,
                c.admin_remarks,
                c.created_at,
                c.resolved_at,
                fi.found_id,
                fi.item_name,
                fi.photo_path,
                cat.name AS category_name,
                loc.location_name
            FROM Claims c
            INNER JOIN Found_Items fi ON c.found_id = fi.found_id
            LEFT JOIN Categories cat ON fi.category_id = cat.category_id
            LEFT JOIN Locations loc ON fi.location_id = loc.location_id
            WHERE c.claimant_id = ?
            ORDER BY c.created_at DESC`,
                [claimantId]
            );

            return res.json({
                error: false,
                claims: rows
            });

        } catch (err) {
            console.error('Get user claims error:', err);
            return res.status(500).json({ error: true, msg: 'Internal server error.' });
        }
    });

    // Catch-all for unmatched routes under this router (Express 5)
    app.all('/*splat', (req, res, next) => next());

};

