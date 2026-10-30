const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool to the MySQL database.
// A pool manages multiple connections, allowing for reuse and handling concurrent requests efficiently.
const pool = mysql.createPool({
    host: process.env.DB_HOST,         // The hostname of the database server
    user: process.env.DB_USER,         // The username for connecting to the database
    password: process.env.DB_PASSWORD, // The password for connecting to the database
    database: process.env.DB_NAME,     // The name of the specific database to use
    waitForConnections: true,          // If the maximum number of connections is reached, wait for a new one
    connectionLimit: 10,               // Establish a maximum of 10 concurrent connections in the pool
    queueLimit: 0                      // No limit on the number of connection requests that can queue up
});

console.log('Database connection pool created.');

// Export the pool so other parts of the application can use it to execute SQL queries.
module.exports = pool;
