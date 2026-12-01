const { getPool } = require('../config/db');

async function listPayments({ member_id, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (member_id) { where += ` AND p.member_id = ?`; params.push(member_id); }
  const [rows] = await pool.query(
    `SELECT p.*, m.first_name, m.last_name, m.membership_number,
            u.username AS recorded_by_name
     FROM payments p
     JOIN members m ON p.member_id = m.member_id
     JOIN users u ON p.recorded_by = u.user_id
     ${where}
     ORDER BY p.payment_date DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM payments p ${where}`, params);
  return { payments: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getPaymentById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM payments WHERE payment_id = ?`, [id]);
  return rows[0] || null;
}

async function getPaymentByCode(code) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM payments WHERE payment_code = ?`, [code]);
  return rows[0] || null;
}

async function createPayment({ member_id, fine_id, amount, payment_method, payment_reference, receipt_number, recorded_by, notes }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO payments (payment_code, member_id, fine_id, amount, payment_method, payment_reference, payment_date, receipt_number, recorded_by, notes)
     VALUES (?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?)`,
    [`PAY-${Date.now()}`, member_id, fine_id || null, amount, payment_method, payment_reference || null, receipt_number || null, recorded_by, notes || null]
  );
  return result.insertId;
}

async function getTotalPaymentsByMember(memberId) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT SUM(amount) AS total FROM payments WHERE member_id = ?`, [memberId]);
  return rows[0].total || 0;
}

async function getPaymentsByDateRange(startDate, endDate) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT * FROM payments WHERE DATE(payment_date) BETWEEN ? AND ? ORDER BY payment_date DESC`,
    [startDate, endDate]
  );
  return rows;
}

module.exports = {
  listPayments,
  getPaymentById,
  getPaymentByCode,
  createPayment,
  getTotalPaymentsByMember,
  getPaymentsByDateRange,
};
