const inventoryModel = require('../models/Inventory');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await inventoryModel.listAudits(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await inventoryModel.createAudit({ ...req.body, conducted_by: req.user.id });
    await createAuditLog({ user_id: req.user.id, action_type: 'inventory.create', description: 'Created inventory audit', entity_type: 'inventory_audit', entity_id: id });
    res.status(201).json({ success: true, message: 'Inventory audit created.', audit_id: id });
  } catch (err) { next(err); }
}

async function updateStatus(req, res, next) {
  try {
    await inventoryModel.updateAuditStatus(req.params.id, req.body.status);
    await createAuditLog({ user_id: req.user.id, action_type: 'inventory.update', description: 'Updated inventory audit status', entity_type: 'inventory_audit', entity_id: req.params.id });
    res.json({ success: true, message: 'Inventory audit updated.' });
  } catch (err) { next(err); }
}

async function items(req, res, next) {
  try {
    const rows = await inventoryModel.getAuditItems(req.params.id);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

async function addItem(req, res, next) {
  try {
    const id = await inventoryModel.addAuditItem({ ...req.body, audit_id: req.params.id });
    res.status(201).json({ success: true, message: 'Audit item added.', item_id: id });
  } catch (err) { next(err); }
}

module.exports = { list, create, updateStatus, items, addItem };
