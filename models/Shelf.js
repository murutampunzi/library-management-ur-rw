const { getPool } = require('../config/db');

async function listShelves({ category_id, page = 1, limit = 50 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (category_id) { where += ` AND category_id = ?`; params.push(category_id); }
  const [rows] = await pool.query(
    `SELECT * FROM shelves ${where} ORDER BY shelf_code LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM shelves ${where}`, params);
  return { shelves: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getShelfById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM shelves WHERE shelf_id = ?`, [id]);
  return rows[0] || null;
}

async function createShelf({ shelf_code, name, location, category_id, capacity }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO shelves (shelf_code, name, location, category_id, capacity) VALUES (?, ?, ?, ?, ?)`,
    [shelf_code, name, location, category_id || null, capacity || null]
  );
  return result.insertId;
}

async function updateShelf(id, data) {
  const pool = getPool();
  await pool.query(
    `UPDATE shelves SET shelf_code = ?, name = ?, location = ?, category_id = ?, capacity = ?, updated_at = CURRENT_TIMESTAMP WHERE shelf_id = ?`,
    [data.shelf_code, data.name, data.location, data.category_id || null, data.capacity || null, id]
  );
}

async function deleteShelf(id) {
  const pool = getPool();
  await pool.query(`DELETE FROM shelves WHERE shelf_id = ?`, [id]);
}

module.exports = {
  listShelves,
  getShelfById,
  createShelf,
  updateShelf,
  deleteShelf,
};
