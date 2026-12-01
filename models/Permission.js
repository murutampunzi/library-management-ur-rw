const { getPool } = require('../config/db');

async function listPermissions() {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM permissions ORDER BY resource, action`);
  return rows;
}

async function getPermissionById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM permissions WHERE permission_id = ?`, [id]);
  return rows[0] || null;
}

async function createPermission({ name, resource, action, description }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO permissions (name, resource, action, description) VALUES (?, ?, ?, ?)`,
    [name, resource, action, description]
  );
  return result.insertId;
}

async function updatePermission(id, { name, resource, action, description }) {
  const pool = getPool();
  await pool.query(`UPDATE permissions SET name = ?, resource = ?, action = ?, description = ? WHERE permission_id = ?`, [name, resource, action, description, id]);
}

async function deletePermission(id) {
  const pool = getPool();
  await pool.query(`DELETE FROM permissions WHERE permission_id = ?`, [id]);
}

module.exports = {
  listPermissions,
  getPermissionById,
  createPermission,
  updatePermission,
  deletePermission,
};
