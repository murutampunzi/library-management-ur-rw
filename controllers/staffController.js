const { getPool } = require('../config/db');
const userModel = require('../models/User');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT u.*, p.first_name, p.last_name, p.phone, r.name AS role_name
       FROM users u
       JOIN user_profiles p ON u.user_id = p.user_id
       JOIN roles r ON u.role_id = r.role_id
       ORDER BY u.created_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await userModel.createUser(req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'staff.create', description: 'Created staff account', entity_type: 'user', entity_id: id });
    res.status(201).json({ success: true, message: 'Staff created.', user_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const pool = getPool();
    await pool.query(`UPDATE users SET is_active = ?, is_suspended = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`, [req.body.is_active, req.body.is_suspended, req.params.id]);
    await createAuditLog({ user_id: req.user.id, action_type: 'staff.update', description: 'Updated staff account', entity_type: 'user', entity_id: req.params.id });
    res.json({ success: true, message: 'Staff updated.' });
  } catch (err) { next(err); }
}

module.exports = { list, create, update };
