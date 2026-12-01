const { getPool } = require('../config/db');

async function createToken(userId, token, expiresAt) {
  const pool = getPool();
  await pool.query(`DELETE FROM password_reset_tokens WHERE user_id = ?`, [userId]);
  const [result] = await pool.query(
    `INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)`,
    [userId, token, expiresAt]
  );
  return result.insertId;
}

async function getToken(token) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM password_reset_tokens WHERE token = ?`, [token]);
  return rows[0] || null;
}

async function markTokenUsed(tokenId) {
  const pool = getPool();
  await pool.query(`UPDATE password_reset_tokens SET used_at = NOW() WHERE token_id = ?`, [tokenId]);
}

async function deleteExpiredTokens() {
  const pool = getPool();
  await pool.query(`DELETE FROM password_reset_tokens WHERE expires_at < NOW()`);
}

module.exports = {
  createToken,
  getToken,
  markTokenUsed,
  deleteExpiredTokens,
};
