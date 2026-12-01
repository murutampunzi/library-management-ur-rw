const { getPool } = require('../config/db');

async function listAudits({ status, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (status) { where += ` AND status = ?`; params.push(status); }
  const [rows] = await pool.query(
    `SELECT ia.*, u.username AS conducted_by_name FROM inventory_audits ia LEFT JOIN users u ON ia.conducted_by = u.user_id ${where} ORDER BY ia.created_at DESC LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM inventory_audits ${where}`, params);
  return { audits: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getAuditById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM inventory_audits WHERE audit_id = ?`, [id]);
  return rows[0] || null;
}

async function createAudit({ audit_code, title, audit_date, conducted_by, notes }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO inventory_audits (audit_code, title, audit_date, status, conducted_by, notes) VALUES (?, ?, ?, 'planned', ?, ?)`,
    [audit_code, title, audit_date, conducted_by, notes || null]
  );
  return result.insertId;
}

async function updateAuditStatus(id, status) {
  const pool = getPool();
  await pool.query(`UPDATE inventory_audits SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE audit_id = ?`, [status, id]);
}

async function addAuditItem({ audit_id, copy_id, book_id, expected_location, actual_location, status, condition_observed, notes }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO inventory_audit_items (audit_id, copy_id, book_id, expected_location, actual_location, status, condition_observed, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [audit_id, copy_id, book_id, expected_location || null, actual_location || null, status || 'found', condition_observed || null, notes || null]
  );
  return result.insertId;
}

async function getAuditItems(auditId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT iai.*, bc.copy_code FROM inventory_audit_items iai JOIN book_copies bc ON iai.copy_id = bc.copy_id WHERE iai.audit_id = ?`,
    [auditId]
  );
  return rows;
}

module.exports = {
  listAudits,
  getAuditById,
  createAudit,
  updateAuditStatus,
  addAuditItem,
  getAuditItems,
};
