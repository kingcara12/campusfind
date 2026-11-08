const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { requireLogin, requireAdmin } = require('../middleware/auth');

module.exports = function(app) {

/**
 * GET /api/admin/claims
 * Optional query: ?status=Pending|Approved|Rejected
 * Returns claims with claimant info and found item details (including private_detail), newest first.
 */
app.get('/api/admin/claims', requireLogin, requireAdmin, async (req, res) => {
    const statusFilter = req.query.status || '';

    try {
        let query = `
            SELECT
                c.claim_id,
                c.status,
                c.proof_description,
                c.created_at,
                c.resolved_at,
                c.admin_remarks,
                u.full_name AS claimant_name,
                u.email AS claimant_email,
                u.user_type AS claimant_user_type,
                fi.found_id,
                fi.item_name,
                fi.description,
                fi.photo_path,
                fi.date_found,
                fi.status AS found_status,
                fi.private_detail,
                cat.name AS category_name,
                loc.location_name
            FROM Claims c
            JOIN Users u ON c.claimant_id = u.user_id
            JOIN Found_Items fi ON c.found_id = fi.found_id
            LEFT JOIN Categories cat ON fi.category_id = cat.category_id
            LEFT JOIN Locations loc ON fi.location_id = loc.location_id
        `;

        const params = [];
        if (statusFilter && ['Pending', 'Approved', 'Rejected'].includes(statusFilter)) {
            query += ` WHERE c.status = ? `;
            params.push(statusFilter);
        }

        query += ` ORDER BY c.created_at DESC `;

        const [rows] = await pool.query(query, params);

        return res.json({
            error: false,
            claims: rows
        });

    } catch (err) {
        console.error('Admin get claims error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

app.patch(
    '/api/admin/claims/:id',
    requireLogin,
    requireAdmin,
    [
        body('action')
            .notEmpty()
            .withMessage('Action is required.')
            .isIn(['approve', 'reject'])
            .withMessage('Invalid action. Must be approve or reject.'),

        body('admin_remarks')
            .optional({ values: 'falsy' })
            .trim()
            .isLength({ min: 3 })
            .withMessage('Admin remarks must be at least 3 characters when provided.')
            .custom((value, { req }) => {
                if (req.body.action === 'reject' && (!value || value.trim().length < 3)) {
                    throw new Error('Admin remarks are required and must be at least 3 characters when rejecting a claim.');
                }
                return true;
            })
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: true,
                msg: 'Validation failed.',
                errors: errors.array().map(e => e.msg)
            });
        }

        const claimId = parseInt(req.params.id, 10);
        if (isNaN(claimId)) {
            return res.status(404).json({ error: true, msg: 'Claim not found.' });
        }

        const { action, admin_remarks } = req.body;
        const adminId = req.session.user_id;

        let connection;
        try {
            connection = await pool.getConnection();
            await connection.beginTransaction();

            const [claimRows] = await connection.query(
                `SELECT c.*, fi.found_id, fi.item_name, fi.user_id AS found_reporter_id, fi.status AS found_status
                 FROM Claims c
                 JOIN Found_Items fi ON c.found_id = fi.found_id
                 WHERE c.claim_id = ?
                 FOR UPDATE`,
                [claimId]
            );

            if (claimRows.length === 0) {
                await connection.rollback();
                return res.status(404).json({ error: true, msg: 'Claim not found.' });
            }

            const claim = claimRows[0];

            if (claim.status !== 'Pending') {
                await connection.rollback();
                return res.status(409).json({ error: true, msg: 'This claim was already processed.' });
            }

            const remarks = admin_remarks || null;


            if (action === 'approve') {
                await connection.query(
                    `UPDATE Claims 
                     SET status = 'Approved', admin_id = ?, admin_remarks = ?, resolved_at = NOW() 
                     WHERE claim_id = ?`,
                    [adminId, remarks, claimId]
                );

                await connection.query(
                    `UPDATE Found_Items SET status = 'Returned' WHERE found_id = ?`,
                    [claim.found_id]
                );

                const [matchRows] = await connection.query(
                    `SELECT im.lost_id 
                     FROM Item_Matches im
                     JOIN Lost_Items li ON im.lost_id = li.lost_id
                     WHERE im.found_id = ? AND li.user_id = ?`,
                    [claim.found_id, claim.claimant_id]
                );

                if (matchRows.length > 0) {
                    const lostIds = matchRows.map(m => m.lost_id);
                    await connection.query(
                        `UPDATE Lost_Items SET status = 'Returned' WHERE lost_id IN (?)`,
                        [lostIds]
                    );
                }

                await connection.query(
                    `INSERT INTO Notifications (user_id, message, type, related_id)
                     VALUES (?, ?, 'claim', ?)`,
                    [
                        claim.claimant_id,
                        `Your claim for "${claim.item_name}" was approved. Please collect the item from the admin office.`,
                        claimId
                    ]
                );

                await connection.query(
                    `INSERT INTO Notifications (user_id, message, type, related_id)
                     VALUES (?, ?, 'claim', ?)`,
                    [
                        claim.found_reporter_id,
                        `The item "${claim.item_name}" you reported was successfully returned to its owner.`,
                        claimId
                    ]
                );

            } else {
                await connection.query(
                    `UPDATE Claims 
                     SET status = 'Rejected', admin_id = ?, admin_remarks = ?, resolved_at = NOW() 
                     WHERE claim_id = ?`,
                    [adminId, remarks, claimId]
                );

                await connection.query(
                    `UPDATE Found_Items SET status = 'Found' WHERE found_id = ?`,
                    [claim.found_id]
                );

                await connection.query(
                    `INSERT INTO Notifications (user_id, message, type, related_id)
                     VALUES (?, ?, 'claim', ?)`,
                    [
                        claim.claimant_id,
                        `Your claim for "${claim.item_name}" was rejected. Reason: ${remarks}`,
                        claimId
                    ]
                );
            }

            await connection.commit();

            return res.json({
                error: false,
                msg: `Claim successfully ${action === 'approve' ? 'approved' : 'rejected'}.`
            });

        } catch (err) {
            if (connection) {
                try { await connection.rollback(); } catch (rbErr) { console.error('Rollback error:', rbErr); }
            }
            console.error('Admin process claim error:', err);
            return res.status(500).json({ error: true, msg: 'Internal server error.' });
        } finally {
            if (connection) connection.release();
        }
    }
);

// Catch-all for unmatched routes under this router (Express 5)
app.all('/*splat', (req, res, next) => next());

};

