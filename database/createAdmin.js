/**
 * Create or Update Admin User Script
 * 
 * Usage:
 *   node database/createAdmin.js <email> <password>
 * 
 * Example:
 *   node database/createAdmin.js admin@campusfind.com securepassword123
 */

require('dotenv').config(); // Load environment variables from .env
const bcrypt = require('bcryptjs');
const pool = require('../config/db'); // Import database connection pool

async function createAdmin() {
    // Get email and password from command-line arguments
    const email = process.argv[2];
    const password = process.argv[3];

    // Validate command-line arguments
    if (!email || !password) {
        console.error('Error: Please provide both email and password.');
        console.log('Usage: node database/createAdmin.js <email> <password>');
        process.exit(1);
    }

    if (password.length < 8) {
        console.error('Error: Password must be at least 8 characters long.');
        process.exit(1);
    }

    try {
        console.log(`Processing admin user for: ${email}...`);

        // Hash the password securely with bcryptjs
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);

        // Check if user with this email already exists
        const [existingUsers] = await pool.query(
            'SELECT user_id FROM Users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            // Update existing user to admin role and staff type
            await pool.query(
                `UPDATE Users 
                 SET password_hash = ?, role = 'admin', user_type = 'staff' 
                 WHERE email = ?`,
                [password_hash, email]
            );
            console.log(`Success: Existing user (${email}) updated to Admin (role: admin, user_type: staff).`);
        } else {
            // Insert new admin user
            await pool.query(
                `INSERT INTO Users (full_name, email, password_hash, role, user_type) 
                 VALUES ('Administrator', ?, ?, 'admin', 'staff')`,
                [email, password_hash]
            );
            console.log(`Success: New Admin user created successfully for ${email}.`);
        }

        // Close database connection pool
        await pool.end();
        process.exit(0);

    } catch (err) {
        console.error('Error creating/updating admin user:', err.message);
        await pool.end();
        process.exit(1);
    }
}

// Run the function
createAdmin();
