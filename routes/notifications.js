const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

module.exports = function(app) {

/**
 * GET /api/notifications
 * Returns the logged-in user's notifications newest first, plus unread_count.
 * Requires authentication.
 */
app.get('/api/notifications', requireLogin, async (req, res) => {
    const userId = req.session.user_id;

    try {
        const [notifications] = await pool.query(
            `SELECT
                notification_id,
                message,
                is_read,
                type,
                related_id,
                created_at
            FROM Notifications
            WHERE user_id = ?
            ORDER BY created_at DESC`,
            [userId]
        );

        const [countRows] = await pool.query(
            `SELECT COUNT(*) AS unread_count
             FROM Notifications
             WHERE user_id = ? AND is_read = 0`,
            [userId]
        );

        return res.json({
            error: false,
            notifications,
            unread_count: countRows[0].unread_count
        });
    } catch (err) {
        console.error('Get notifications error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

/**
 * PATCH /api/notifications/:id/read
 * Marks a specific notification as read.
 * Returns 404 if the notification does not belong to the logged-in user.
 * Requires authentication.
 */
app.patch('/api/notifications/:id/read', requireLogin, async (req, res) => {
    const userId = req.session.user_id;
    const notificationId = parseInt(req.params.id, 10);

    if (isNaN(notificationId)) {
        return res.status(404).json({ error: true, msg: 'Notification not found.' });
    }

    try {
        const [result] = await pool.query(
            `UPDATE Notifications
             SET is_read = 1
             WHERE notification_id = ? AND user_id = ?`,
            [notificationId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: true, msg: 'Notification not found.' });
        }

        return res.json({
            error: false,
            msg: 'Notification marked as read.'
        });
    } catch (err) {
        console.error('Mark notification read error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

/**
 * PATCH /api/notifications/read-all
 * Marks all unread notifications for the logged-in user as read.
 * Requires authentication.
 */
app.patch('/api/notifications/read-all', requireLogin, async (req, res) => {
    const userId = req.session.user_id;

    try {
        const [result] = await pool.query(
            `UPDATE Notifications
             SET is_read = 1
             WHERE user_id = ? AND is_read = 0`,
            [userId]
        );

        return res.json({
            error: false,
            msg: 'All notifications marked as read.',
            updated_count: result.affectedRows
        });
    } catch (err) {
        console.error('Mark all notifications read error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

app.all('/*splat', (req, res, next) => next());

};
