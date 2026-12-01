const { getPool } = require('../config/db');

async function listAnnouncements({ target_audience, is_published, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (target_audience) { where += ` AND target_audience = ?`; params.push(target_audience); }
  if (is_published !== undefined) { where += ` AND is_published = ?`; params.push(is_published); }
  const now = new Date();
  where += ` AND (publish_from IS NULL OR publish_from <= ?)`;
  params.push(now);
  where += ` AND (publish_until IS NULL OR publish_until >= ?)`;
  params.push(now);
  const [rows] = await pool.query(
    `SELECT a.*, u.username AS created_by_name FROM announcements a LEFT JOIN users u ON a.created_by = u.user_id ${where} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM announcements ${where}`, params);
  return { announcements: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getAnnouncementById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM announcements WHERE announcement_id = ?`, [id]);
  return rows[0] || null;
}

async function createAnnouncement({ title, content, type, target_audience, is_published, publish_from, publish_until, created_by }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO announcements (title, content, type, target_audience, is_published, publish_from, publish_until, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, content, type, target_audience, is_published, publish_from || null, publish_until || null, created_by]
  );
  return result.insertId;
}

async function updateAnnouncement(id, data) {
  const pool = getPool();
  await pool.query(
    `UPDATE announcements SET title = ?, content = ?, type = ?, target_audience = ?, is_published = ?, publish_from = ?, publish_until = ?, updated_at = CURRENT_TIMESTAMP WHERE announcement_id = ?`,
    [data.title, data.content, data.type, data.target_audience, data.is_published, data.publish_from || null, data.publish_until || null, id]
  );
}

async function deleteAnnouncement(id) {
  const pool = getPool();
  await pool.query(`DELETE FROM announcements WHERE announcement_id = ?`, [id]);
}

module.exports = {
  listAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
