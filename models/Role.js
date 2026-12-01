const { getPool } = require('../config/db');

async function listRoles() {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM roles ORDER BY name`);
  return rows;
}

async function getRoleById(id) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM roles WHERE role_id = ?`, [id]);
  return rows[0] || null;
}

async function getRoleByName(name) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM roles WHERE name = ?`, [name]);
  return rows[0] || null;
}

async function createRole({ name, display_name, description, is_system = 0 }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO roles (name, display_name, description, is_system) VALUES (?, ?, ?, ?)`,
    [name, display_name, description, is_system]
  );
  return result.insertId;
}

async function updateRole(id, { name, display_name, description }) {
  const pool = getPool();
  await pool.query(`UPDATE roles SET name = ?, display_name = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE role_id = ?`, [name, display_name, description, id]);
}

async function deleteRole(id) {
  const pool = getPool();
  await pool.query(`DELETE FROM roles WHERE role_id = ?`, [id]);
}

async function getRolePermissions(roleId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT p.name FROM role_permissions rp JOIN permissions p ON rp.permission_id = p.permission_id WHERE rp.role_id = ?`,
    [roleId]
  );
  return rows.map((r) => r.name);
}

async function setRolePermissions(roleId, permissionIds) {
  const pool = getPool();
  await pool.query(`DELETE FROM role_permissions WHERE role_id = ?`, [roleId]);
  if (permissionIds && permissionIds.length > 0) {
    const values = permissionIds.map((pid) => `(${roleId}, ${parseInt(pid, 10)})`).join(',');
    await pool.query(`INSERT INTO role_permissions (role_id, permission_id) VALUES ${values}`);
  }
}

module.exports = {
  listRoles,
  getRoleById,
  getRoleByName,
  createRole,
  updateRole,
  deleteRole,
  getRolePermissions,
  setRolePermissions,
};
