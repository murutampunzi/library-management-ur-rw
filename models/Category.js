const { getPool } = require('../config/db');

async function listCategories({ search, page = 1, limit = 50 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];
  if (search) {
    where += ` AND name LIKE ?`;
    params.push(`%${search}%`);
  }
  const [rows] = await pool.query(
    `SELECT * FROM categories ${where} ORDER BY name LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM categories ${where}`, params);
  return { categories: rows, total: countRows[0].total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
}

async function getCategoryById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM categories WHERE category_id = ?`, [id]);
  return rows[0] || null;
}

async function createCategory({ name, description, parent_category_id }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO categories (name, description, parent_category_id) VALUES (?, ?, ?)`,
    [name, description, parent_category_id || null]
  );
  return result.insertId;
}

async function updateCategory(id, { name, description, parent_category_id }) {
  const pool = getPool();
  await pool.query(
    `UPDATE categories SET name = ?, description = ?, parent_category_id = ?, updated_at = CURRENT_TIMESTAMP WHERE category_id = ?`,
    [name, description, parent_category_id || null, id]
  );
}

async function deleteCategory(id) {
  const pool = getPool();
  const [used] = await pool.query(`SELECT COUNT(*) AS cnt FROM books WHERE category_id = ?`, [id]);
  if (used[0].cnt > 0) {
    const err = new Error('Cannot delete category with associated books.');
    err.statusCode = 400;
    throw err;
  }
  const [children] = await pool.query(`SELECT COUNT(*) AS cnt FROM categories WHERE parent_category_id = ?`, [id]);
  if (children[0].cnt > 0) {
    const err = new Error('Cannot delete category with subcategories.');
    err.statusCode = 400;
    throw err;
  }
  await pool.query(`DELETE FROM categories WHERE category_id = ?`, [id]);
}

async function getSubcategories(parentId) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM categories WHERE parent_category_id = ? ORDER BY name`, [parentId]);
  return rows;
}

module.exports = {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getSubcategories,
};
