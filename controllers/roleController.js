const roleModel = require('../models/Role');

async function list(req, res, next) {
  try {
    const roles = await roleModel.listRoles();
    res.json({ success: true, data: roles });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const role = await roleModel.getRoleById(req.params.id);
    if (!role) { const err = new Error('Role not found.'); err.statusCode = 404; throw err; }
    const permissions = await roleModel.getRolePermissions(role.role_id);
    res.json({ success: true, data: { ...role, permissions } });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await roleModel.createRole(req.body);
    res.status(201).json({ success: true, message: 'Role created.', role_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await roleModel.updateRole(req.params.id, req.body);
    res.json({ success: true, message: 'Role updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await roleModel.deleteRole(req.params.id);
    res.json({ success: true, message: 'Role deleted.' });
  } catch (err) { next(err); }
}

async function permissions(req, res, next) {
  try {
    const { role_id } = req.params;
    const perms = await roleModel.getRolePermissions(role_id);
    res.json({ success: true, data: perms });
  } catch (err) { next(err); }
}

async function setPermissions(req, res, next) {
  try {
    const { role_id } = req.params;
    await roleModel.setRolePermissions(role_id, req.body.permission_ids || []);
    res.json({ success: true, message: 'Role permissions updated.' });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove, permissions, setPermissions };
