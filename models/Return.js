const { getPool } = require('../config/db');

async function listReturns({ member_id, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (member_id) { where += ` AND r.member_id = ?`; params.push(member_id); }
  const [rows] = await pool.query(
    `SELECT r.*, ri.copy_id, ri.condition_on_return, ri.fine_amount, ri.status AS item_status,
            bc.copy_code, bk.title AS book_title
     FROM returns r
     JOIN return_items ri ON ri.return_id = r.return_id
     JOIN book_copies bc ON bc.copy_id = ri.copy_id
     JOIN books bk ON bk.book_id = bc.book_id
     ${where}
     ORDER BY r.return_date DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM returns r ${where}`, params);
  return { returns: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getReturnById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM returns WHERE return_id = ?`, [id]);
  return rows[0] || null;
}

async function createReturn({ borrowing_id, librarian_id, notes }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO returns (return_code, borrowing_id, librarian_id, return_date, notes)
     VALUES (?, ?, ?, NOW(), ?)`,
    [`RET-${Date.now()}`, borrowing_id, librarian_id || null, notes || null]
  );
  return result.insertId;
}

async function addReturnItem({ return_id, copy_id, condition_on_return, fine_amount }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO return_items (return_id, copy_id, condition_on_return, fine_amount)
     VALUES (?, ?, ?, ?)`,
    [return_id, copy_id, condition_on_return, fine_amount || 0]
  );
  return result.insertId;
}

module.exports = {
  listReturns,
  getReturnById,
  createReturn,
  addReturnItem,
};
