const pool = require('../config/db');

module.exports = function(app) {
    // GET /api/categories - Returns all categories (public, no auth required)
    app.get('/api/categories', async (req, res) => {
        try {
            const [rows] = await pool.query(
                'SELECT category_id, name, description FROM Categories ORDER BY name'
            );
            return res.json({ error: false, categories: rows });
        } catch (err) {
            console.error('Get categories error:', err);
            return res.status(500).json({ error: true, msg: 'Internal server error.' });
        }
    });

    // GET /api/locations - Returns all locations (public, no auth required)
    app.get('/api/locations', async (req, res) => {
        try {
            const [rows] = await pool.query(
                'SELECT location_id, location_name, building, area, description FROM Locations ORDER BY location_name'
            );
            return res.json({ error: false, locations: rows });
        } catch (err) {
            console.error('Get locations error:', err);
            return res.status(500).json({ error: true, msg: 'Internal server error.' });
        }
    });
};
