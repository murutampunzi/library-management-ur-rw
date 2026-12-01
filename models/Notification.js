const { getPool } = require('../config/db');

async function createNotification({ user_id, member_id, title, message, type = 'info', channel = 'in_system', related_type, related_id, expires_at }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO notifications (user_id, member_id, title, message, type, channel, related_type, related_id, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [user_id || null, member_id || null, title, message, type, channel, related_type || null, related_id || null, expires_at || null]
  );
  return result.insertId;
}

async function listNotifications({ user_id, member_id, is_read, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (user_id) { where += ` AND user_id = ?`; params.push(user_id); }
  if (member_id) { where += ` AND member_id = ?`; params.push(member_id); }
  if (is_read !== undefined) { where += ` AND is_read = ?`; params.push(is_read); }
  const [rows] = await pool.query(
    `SELECT * FROM notifications ${where} ORDER BY sent_at DESC LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM notifications ${where}`, params);
  return { notifications: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function markNotificationRead(id) {
  const pool = getPool();
  await pool.query(`UPDATE notifications SET is_read = 1, read_at = NOW() WHERE notification_id = ?`, [id]);
}

async function markAllNotificationsRead(userId) {
  const pool = getPool();
  await pool.query(`UPDATE notifications SET is_read = 1, read_at = NOW() WHERE user_id = ? AND is_read = 0`, [userId]);
}

async function getUnreadCount(userId) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT COUNT(*) AS cnt FROM notifications WHERE user_id = ? AND is_read = 0`, [userId]);
  return rows[0].cnt;
}

module.exports = {
  createNotification,
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getUnreadCount,
};
