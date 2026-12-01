const { getPool } = require('../config/db');

async function listAuthors({ search, page = 1, limit = 50 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (search) {
    where += ` AND name LIKE ?`;
    params.push(`%${search}%`);
  }
  const [rows] = await pool.query(
    `SELECT * FROM authors ${where} ORDER BY name LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM authors ${where}`, params);
  return { authors: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getAuthorById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM authors WHERE author_id = ?`, [id]);
  return rows[0] || null;
}

async function createAuthor({ name, biography }) {
  const pool = getPool();
  const [result] = await pool.query(`INSERT INTO authors (name, biography) VALUES (?, ?)`, [name, biography]);
  return result.insertId;
}

async function updateAuthor(id, { name, biography }) {
  const pool = getPool();
  await pool.query(`UPDATE authors SET name = ?, biography = ?, updated_at = CURRENT_TIMESTAMP WHERE author_id = ?`, [name, biography, id]);
}

async function deleteAuthor(id) {
  const pool = getPool();
  const [used] = await pool.query(`SELECT COUNT(*) AS cnt FROM books WHERE author_id = ?`, [id]);
  if (used[0].cnt > 0) {
    const err = new Error('Cannot delete author with associated books.');
    err.statusCode = 400;
    throw err;
  }
  await pool.query(`DELETE FROM authors WHERE author_id = ?`, [id]);
}

module.exports = {
  listAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
};
