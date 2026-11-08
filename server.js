require('dotenv').config(); // Load environment variables from .env file
const express = require('express');
const path = require('path');
const session = require('express-session');
const pool = require('./config/db'); // Import the database connection pool
const authRoutes = require('./routes/auth'); // Import auth routes
const lookupsRoutes = require('./routes/lookups'); // Import lookups routes
const itemsRoutes = require('./routes/items'); // Import items routes
const matchesRoutes = require('./routes/matches'); // Import matches routes
const notificationsRoutes = require('./routes/notifications'); // Import notifications routes
const claimsRoutes = require('./routes/claims'); // Import claims routes
const adminRoutes = require('./routes/admin'); // Import admin routes


const app = express();
const PORT = process.env.PORT || 3000; // Use port from .env or default to 3000

// Statically serve the 'public' folder. Files inside like HTML, CSS, JS can be accessed directly from the root URL.
// E.g., /index.html serves c:\...\public\index.html
app.use(express.static(path.join(__dirname, 'public')));

// Middleware to parse incoming JSON request bodies. Available as req.body in routes.
app.use(express.json());

// Middleware to parse URL-encoded request bodies (often from HTML forms). Available as req.body in routes.
app.use(express.urlencoded({ extended: true }));

// Configure and use express-session middleware.
// This stores session data, giving each user a unique session to store small amounts of data.
app.use(session({
    secret: process.env.SESSION_SECRET, // Strong, random secret from .env used to sign the session cookie
    resave: false,                   // Don't save session if unmodified
    saveUninitialized: false,         // Don't create session until something is stored
    cookie: {
        httpOnly: true,                // Prevents client-side JS from accessing the cookie, enhancing security
        maxAge: 2 * 60 * 60 * 1000   // Session cookie expiration (2 hours in milliseconds)
    }
}));

// Register authentication and user routes
authRoutes(app);
// Register public lookup routes
lookupsRoutes(app);
// Register items routes
app.use('/api', itemsRoutes);
// Register matches routes
matchesRoutes(app);
// Register notifications routes
notificationsRoutes(app);
// Register claims routes
claimsRoutes(app);
// Register admin routes
adminRoutes(app);


// Basic API route to check server and database health.
// GET /api/health
app.get('/api/health', async (req, resp, next) => {
    try {
        // Run a simple query to verify database connection through the pool.
        const [rows] = await pool.query('SELECT 1 as "status"');

        // Respond with success and database status if the query works.
        resp.json({
            error: false,
            server: 'online',
            database: 'online',
            db_check: rows[0].status === 1 ? 'OK' : 'FAIL'
        });

    } catch (err) {
        // If an error occurs, send a success response indicating database issue.
        resp.json({
            error: true,
            msg: "System check failed.",
            errors: [err.message],
            server: 'online',
            database: 'offline'
        });
    }
});

// 404 Unmatched Request Middleware (after all other routes, no wildcard path)
app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({
            error: true,
            msg: 'Route not found.'
        });
    }
    return res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// Start the Express server.
app.listen(PORT, () => {
    console.log(`CampusFind Backend listening on http://localhost:${PORT}`);
});

