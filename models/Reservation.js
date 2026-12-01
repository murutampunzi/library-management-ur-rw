const { getPool } = require('../config/db');

async function listReservations({ member_id, status, book_id, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (member_id) { where += ` AND r.member_id = ?`; params.push(member_id); }
  if (status) { where += ` AND r.status = ?`; params.push(status); }
  if (book_id) { where += ` AND r.book_id = ?`; params.push(book_id); }
  const [rows] = await pool.query(
    `SELECT r.*, b.title AS book_title, b.book_code
     FROM reservations r
     JOIN books b ON r.book_id = b.book_id
     ${where}
     ORDER BY r.reservation_date DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM reservations r ${where}`, params);
  return { reservations: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getReservationById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM reservations WHERE reservation_id = ?`, [id]);
  return rows[0] || null;
}

async function getReservationByCode(code) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM reservations WHERE reservation_code = ?`, [code]);
  return rows[0] || null;
}

async function createReservation({ member_id, book_id, copy_id, expiration_date }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO reservations (reservation_code, member_id, book_id, copy_id, reservation_date, expiration_date, status)
     VALUES (?, ?, ?, ?, NOW(), ?, 'pending')`,
    [`RES-${Date.now()}`, member_id, book_id, copy_id || null, expiration_date]
  );
  return result.insertId;
}

async function updateReservationStatus(id, status) {
  const pool = getPool();
  const now = new Date();
  let setClause = `status = ?, updated_at = CURRENT_TIMESTAMP`;
  const params = [status, id];
  if (status === 'fulfilled') { setClause = `status = ?, fulfilled_at = NOW(), updated_at = CURRENT_TIMESTAMP`; }
  if (status === 'cancelled') { setClause = `status = ?, cancelled_at = NOW(), updated_at = CURRENT_TIMESTAMP`; }
  await pool.query(`UPDATE reservations SET ${setClause} WHERE reservation_id = ?`, [...params]);
}

async function cancelReservation(id) {
  const pool = getPool();
  await pool.query(`UPDATE reservations SET status = 'cancelled', cancelled_at = NOW(), updated_at = CURRENT_TIMESTAMP WHERE reservation_id = ?`, [id]);
}

async function getActiveReservationsForBook(bookId) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM reservations WHERE book_id = ? AND status = 'pending' ORDER BY queue_position ASC, reservation_date ASC`, [bookId]);
  return rows;
}

module.exports = {
  listReservations,
  getReservationById,
  getReservationByCode,
  createReservation,
  updateReservationStatus,
  cancelReservation,
  getActiveReservationsForBook,
};
