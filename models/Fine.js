const { getPool } = require('../config/db');

async function listFines({ member_id, status, type, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (member_id) { where += ` AND f.member_id = ?`; params.push(member_id); }
  if (status) { where += ` AND f.status = ?`; params.push(status); }
  if (type) { where += ` AND f.type = ?`; params.push(type); }
  const [rows] = await pool.query(
    `SELECT f.*, m.first_name, m.last_name, m.membership_number
     FROM fines f
     JOIN members m ON f.member_id = m.member_id
     ${where}
     ORDER BY f.issued_at DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM fines f ${where}`, params);
  return { fines: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getFineById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM fines WHERE fine_id = ?`, [id]);
  return rows[0] || null;
}

async function getFineByCode(code) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM fines WHERE fine_code = ?`, [code]);
  return rows[0] || null;
}

async function createFine({ member_id, borrowing_item_id, type, amount, description, issued_by }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO fines (fine_code, member_id, borrowing_item_id, type, amount, description, status, issued_by)
     VALUES (?, ?, ?, ?, ?, ?, 'unpaid', ?)`,
    [`FINE-${Date.now()}`, member_id, borrowing_item_id || null, type, amount, description || null, issued_by || null]
  );
  return result.insertId;
}

async function updateFineStatus(id, status, waivedBy, waiverReason) {
  const pool = getPool();
  if (status === 'waived') {
    await pool.query(`UPDATE fines SET status = ?, waived_by = ?, waived_at = NOW(), waiver_reason = ?, updated_at = CURRENT_TIMESTAMP WHERE fine_id = ?`, [status, waivedBy, waiverReason || null, id]);
  } else {
    await pool.query(`UPDATE fines SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE fine_id = ?`, [status, id]);
  }
}

async function getOutstandingFinesByMember(memberId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT * FROM fines WHERE member_id = ? AND status IN ('unpaid','partially_paid') ORDER BY issued_at DESC`,
    [memberId]
  );
  return rows;
}

async function calculateOverdueFine(daysOverdue, dailyRate) {
  return Math.max(0, daysOverdue) * parseFloat(dailyRate);
}

module.exports = {
  listFines,
  getFineById,
  getFineByCode,
  createFine,
  updateFineStatus,
  getOutstandingFinesByMember,
  calculateOverdueFine,
};
