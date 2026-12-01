const { getPool } = require('../config/db');

async function createAuditLog({ user_id, member_id, action_type, description, entity_type, entity_id, ip_address, user_agent }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO audit_logs (user_id, member_id, action_type, description, entity_type, entity_id, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [user_id || null, member_id || null, action_type, description, entity_type || null, entity_id || null, ip_address || null, user_agent || null]
  );
  return result.insertId;
}

async function listAuditLogs({ user_id, action_type, page = 1, limit = 50 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (user_id) { where += ` AND user_id = ?`; params.push(user_id); }
  if (action_type) { where += ` AND action_type = ?`; params.push(action_type); }
  const [rows] = await pool.query(
    `SELECT al.*, u.username FROM audit_logs al LEFT JOIN users u ON al.user_id = u.user_id ${where} ORDER BY al.created_at DESC LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM audit_logs ${where}`, params);
  return { logs: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

module.exports = {
  createAuditLog,
  listAuditLogs,
};
