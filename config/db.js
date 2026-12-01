const mysql = require('mysql2/promise');
require('dotenv').config();

let pool = null;

/**
 * Initialize the MySQL connection pool.
 * Called once when the application starts.
 */
async function initDb() {
  if (pool) return pool;

  pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'alms_db',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || 10,
    acquireTimeout: 60000,
    timeout: 60000,
    charset: 'utf8mb4',
    timezone: '+00:00',
    // Enable multiple statements for seed scripts if needed
    multipleStatements: false,
    // Support named placeholders style via mysql2
    decimalNumbers: true,
  });

  // Test the connection
  try {
    const conn = await pool.getConnection();
    console.log(`[DB] Connected to MySQL database: ${process.env.DB_NAME}`);
    conn.release();
  } catch (err) {
    console.error('[DB] Failed to connect to MySQL:', err.message);
    throw err;
  }

  return pool;
}

/**
 * Get the connection pool instance.
 */
function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initDb() first.');
  }
  return pool;
}

/**
 * Close all connections in the pool.
 */
async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('[DB] MySQL pool closed.');
  }
}

module.exports = { initDb, getPool, closeDb };
