const { getPool } = require('../config/db');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12;

/** Hash a plaintext password */
async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** Compare plaintext password against a hash */
async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

/** Find user by email */
async function findByEmail(email) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT u.*, r.name AS role_name, r.display_name AS role_display_name
     FROM users u
     JOIN roles r ON u.role_id = r.role_id
     WHERE u.email = ?`,
    [email]
  );
  return rows[0] || null;
}

/** Find user by id */
async function findById(id) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT u.*, r.name AS role_name, r.display_name AS role_display_name
     FROM users u
     JOIN roles r ON u.role_id = r.role_id
     WHERE u.user_id = ?`,
    [id]
  );
  return rows[0] || null;
}

/** Create a new user */
async function createUser({ username, email, password, role_id }) {
  const passwordHash = await hashPassword(password);
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO users (username, email, password_hash, role_id) VALUES (?, ?, ?, ?)`,
    [username, email, passwordHash, role_id]
  );
  return result.insertId;
}

/** Update password */
async function updatePassword(userId, newPassword) {
  const passwordHash = await hashPassword(newPassword);
  const pool = getPool();
  await pool.query(
    `UPDATE users SET password_hash = ?, password_changed_at = CURRENT_TIMESTAMP WHERE user_id = ?`,
    [passwordHash, userId]
  );
}

/** Record successful login */
async function recordLogin(userId) {
  const pool = getPool();
  await pool.query(
    `UPDATE users SET last_login_at = CURRENT_TIMESTAMP, failed_login_attempts = 0, locked_until = NULL WHERE user_id = ?`,
    [userId]
  );
}

/** Increment failed login attempts */
async function incrementFailedAttempts(userId) {
  const pool = getPool();
  await pool.query(
    `UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE user_id = ?`,
    [userId]
  );
}

/** Lock account until a timestamp */
async function lockAccount(userId, lockedUntil) {
  const pool = getPool();
  await pool.query(
    `UPDATE users SET locked_until = ? WHERE user_id = ?`,
    [lockedUntil, userId]
  );
}

/** Get user's permissions via role */
async function getUserPermissions(userId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT p.name
     FROM users u
     JOIN role_permissions rp ON u.role_id = rp.role_id
     JOIN permissions p ON rp.permission_id = p.permission_id
     WHERE u.user_id = ?`,
    [userId]
  );
  return rows.map((r) => r.name);
}

module.exports = {
  hashPassword,
  comparePassword,
  findByEmail,
  findById,
  createUser,
  updatePassword,
  recordLogin,
  incrementFailedAttempts,
  lockAccount,
  getUserPermissions,
};
