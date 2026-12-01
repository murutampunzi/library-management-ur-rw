const { getPool } = require('../config/db');

async function listBorrowings({ member_id, status, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (member_id) {
    where += ` AND b.member_id = ?`;
    params.push(member_id);
  }
  if (status) {
    where += ` AND b.status = ?`;
    params.push(status);
  }
  const [rows] = await pool.query(
    `SELECT b.*, m.first_name, m.last_name, m.membership_number,
            u.first_name AS librarian_first_name, u.last_name AS librarian_last_name
     FROM borrowings b
     JOIN members m ON b.member_id = m.member_id
     LEFT JOIN librarians l ON b.librarian_id = l.librarian_id
     LEFT JOIN users u ON l.user_id = u.user_id
     ${where}
     ORDER BY b.issue_date DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM borrowings b ${where}`, params);
  return { borrowings: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getBorrowingById(id) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT b.*, m.first_name, m.last_name, m.membership_number
     FROM borrowings b
     JOIN members m ON b.member_id = m.member_id
     WHERE b.borrowing_id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function getBorrowingByTransactionCode(code) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM borrowings WHERE transaction_code = ?`, [code]);
  return rows[0] || null;
}

async function createBorrowing({ member_id, librarian_id, due_date, notes }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO borrowings (transaction_code, member_id, librarian_id, issue_date, due_date, status, notes)
     VALUES (?, ?, ?, NOW(), ?, 'active', ?)`,
    [`TXN-${Date.now()}`, member_id, librarian_id || null, due_date, notes || null]
  );
  return result.insertId;
}

async function addBorrowingItem({ borrowing_id, copy_id, due_date }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO borrowing_items (borrowing_id, copy_id, issue_date, due_date, status)
     VALUES (?, ?, NOW(), ?, 'active')`,
    [borrowing_id, copy_id, due_date]
  );
  return result.insertId;
}

async function getBorrowingItems(borrowingId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT bi.*, bc.copy_code, bc.barcode, bk.title AS book_title, bk.book_code
     FROM borrowing_items bi
     JOIN book_copies bc ON bi.copy_id = bc.copy_id
     JOIN books bk ON bc.book_id = bk.book_id
     WHERE bi.borrowing_id = ?`,
    [borrowingId]
  );
  return rows;
}

async function updateBorrowingStatus(id, status) {
  const pool = getPool();
  await pool.query(`UPDATE borrowings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE borrowing_id = ?`, [status, id]);
}

async function updateBorrowingItemStatus(itemId, status, conditionOnReturn, returnDate) {
  const pool = getPool();
  await pool.query(
    `UPDATE borrowing_items SET status = ?, condition_on_return = ?, return_date = ?, updated_at = CURRENT_TIMESTAMP WHERE borrowing_item_id = ?`,
    [status, conditionOnReturn || null, returnDate, itemId]
  );
}

async function getActiveBorrowings() {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT b.*, m.first_name, m.last_name, m.email
     FROM borrowings b
     JOIN members m ON b.member_id = m.member_id
     WHERE b.status = 'active' AND b.due_date < NOW()`
  );
  return rows;
}

module.exports = {
  listBorrowings,
  getBorrowingById,
  getBorrowingByTransactionCode,
  createBorrowing,
  addBorrowingItem,
  getBorrowingItems,
  updateBorrowingStatus,
  updateBorrowingItemStatus,
  getActiveBorrowings,
};
