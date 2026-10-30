/**
 * Authentication and Authorization Middleware
 * 
 * These middleware functions inspect the user's express-session state
 * to protect routes from unauthorized access or non-admin users.
 */

/**
 * Middleware to ensure the user is logged in.
 * If not logged in, returns a 401 Unauthorized JSON response.
 */
function requireLogin(req, res, next) {
    // Check if session exists and contains a valid user_id
    if (!req.session || !req.session.user_id) {
        return res.status(401).json({
            error: true,
            msg: 'Unauthorized. Please log in to access this resource.'
        });
    }
    // User is authenticated, proceed to the next handler
    next();
}

/**
 * Middleware to ensure the logged-in user has 'admin' privileges.
 * If not logged in, returns 401. If logged in but not an admin, returns 403 Forbidden.
 */
function requireAdmin(req, res, next) {
    // Check if user is logged in first
    if (!req.session || !req.session.user_id) {
        return res.status(401).json({
            error: true,
            msg: 'Unauthorized. Please log in.'
        });
    }

    // Check if the user's role is admin
    if (req.session.role !== 'admin') {
        return res.status(403).json({
            error: true,
            msg: 'Forbidden. Administrator privileges required.'
        });
    }

    // User is an admin, proceed to the next handler
    next();
}

module.exports = {
    requireLogin,
    requireAdmin
};
