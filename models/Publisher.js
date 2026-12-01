const { getPool } = require('../config/db');

async function listPublishers({ search, page = 1, limit = 50 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (search) {
    where += ` AND name LIKE ?`;
    params.push(`%${search}%`);
  }
  const [rows] = await pool.query(
    `SELECT * FROM publishers ${where} ORDER BY name LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM publishers ${where}`, params);
  return { publishers: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getPublisherById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM publishers WHERE publisher_id = ?`, [id]);
  return rows[0] || null;
}

async function createPublisher({ name, address, phone, email, website }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO publishers (name, address, phone, email, website) VALUES (?, ?, ?, ?, ?)`,
    [name, address, phone, email, website]
  );
  return result.insertId;
}

async function updatePublisher(id, { name, address, phone, email, website }) {
  const pool = getPool();
  await pool.query(
    `UPDATE publishers SET name = ?, address = ?, phone = ?, email = ?, website = ?, updated_at = CURRENT_TIMESTAMP WHERE publisher_id = ?`,
    [name, address, phone, email, website, id]
  );
}

async function deletePublisher(id) {
  const pool = getPool();
  const [used] = await pool.query(`SELECT COUNT(*) AS cnt FROM books WHERE publisher_id = ?`, [id]);
  if (used[0].cnt > 0) {
    const err = new Error('Cannot delete publisher with associated books.');
    err.statusCode = 400;
    throw err;
  }
  await pool.query(`DELETE FROM publishers WHERE publisher_id = ?`, [id]);
}

module.exports = {
  listPublishers,
  getPublisherById,
  createPublisher,
  updatePublisher,
  deletePublisher,
};
