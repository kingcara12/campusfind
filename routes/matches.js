const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');

module.exports = function(app) {

/**
 * GET /api/matches
 * Returns matches where the lost item belongs to the logged-in user
 * and the found item's status is 'Found', sorted by match_score descending.
 * Includes match_id, match_score, lost item id/name, found item details.
 * Requires authentication.
 */
app.get('/api/matches', requireLogin, async (req, res) => {
    const userId = req.session.user_id;

    try {
        const [rows] = await pool.query(
            `SELECT
                im.match_id,
                im.match_score,
                li.lost_id,
                li.item_name AS lost_item_name,
                fi.found_id,
                fi.item_name AS found_item_name,
                fi.description AS found_description,
                fi.photo_path AS found_photo_path,
                c.name AS category_name,
                l.location_name,
                fi.date_found
            FROM Item_Matches im
            JOIN Lost_Items li ON im.lost_id = li.lost_id
            JOIN Found_Items fi ON im.found_id = fi.found_id
            LEFT JOIN Categories c ON fi.category_id = c.category_id
            LEFT JOIN Locations l ON fi.location_id = l.location_id
            WHERE li.user_id = ?
              AND fi.status = 'Found'
            ORDER BY im.match_score DESC`,
            [userId]
        );

        return res.json({
            error: false,
            matches: rows
        });
    } catch (err) {
        console.error('Get matches error:', err);
        return res.status(500).json({ error: true, msg: 'Internal server error.' });
    }
});

app.all('/*splat', (req, res, next) => next());

};
