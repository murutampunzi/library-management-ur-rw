const { getPool } = require('../config/db');

async function listCopies({ book_id, status, page = 1, limit = 50 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (book_id) {
    where += ` AND book_id = ?`;
    params.push(book_id);
  }
  if (status) {
    where += ` AND status = ?`;
    params.push(status);
  }
  const [rows] = await pool.query(
    `SELECT * FROM book_copies ${where} ORDER BY copy_code LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM book_copies ${where}`, params);
  return { copies: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getCopyById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM book_copies WHERE copy_id = ?`, [id]);
  return rows[0] || null;
}

async function getCopyByCode(copyCode) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM book_copies WHERE copy_code = ?`, [copyCode]);
  return rows[0] || null;
}

async function getCopyByBarcode(barcode) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM book_copies WHERE barcode = ?`, [barcode]);
  return rows[0] || null;
}

async function createCopy({ copy_code, barcode, book_id, shelf_id, rack_number, condition, date_acquired, notes }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO book_copies (copy_code, barcode, book_id, shelf_id, rack_number, condition, date_acquired, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [copy_code, barcode, book_id, shelf_id || null, rack_number || null, condition || 'good', date_acquired, notes || null]
  );
  return result.insertId;
}

async function updateCopy(id, data) {
  const pool = getPool();
  await pool.query(
    `UPDATE book_copies SET status = ?, shelf_id = ?, rack_number = ?, condition = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE copy_id = ?`,
    [data.status, data.shelf_id || null, data.rack_number || null, data.condition, data.notes || null, id]
  );
}

async function setCopyStatus(id, status) {
  const pool = getPool();
  await pool.query(`UPDATE book_copies SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE copy_id = ?`, [status, id]);
}

async function deleteCopy(id) {
  const pool = getPool();
  const [active] = await pool.query(`SELECT COUNT(*) AS cnt FROM borrowing_items WHERE copy_id = ? AND status = 'active'`, [id]);
  if (active[0].cnt > 0) {
    const err = new Error('Cannot delete copy that is currently borrowed.');
    err.statusCode = 400;
    throw err;
  }
  await pool.query(`DELETE FROM book_copies WHERE copy_id = ?`, [id]);
}

async function generateCopyCode(bookId) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT COUNT(*) AS cnt FROM book_copies WHERE book_id = ?`, [bookId]);
  const seq = String(rows[0].cnt + 1).padStart(4, '0');
  const [book] = await pool.query(`SELECT book_code FROM books WHERE book_id = ?`, [bookId]);
  return `${book[0].book_code}-CP-${seq}`;
}

module.exports = {
  listCopies,
  getCopyById,
  getCopyByCode,
  getCopyByBarcode,
  createCopy,
  updateCopy,
  setCopyStatus,
  deleteCopy,
  generateCopyCode,
};
