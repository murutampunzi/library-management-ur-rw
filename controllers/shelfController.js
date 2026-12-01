const shelfModel = require('../models/Shelf');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await shelfModel.listShelves(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await shelfModel.createShelf(req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'shelf.create', description: 'Created shelf', entity_type: 'shelf', entity_id: id });
    res.status(201).json({ success: true, message: 'Shelf created.', shelf_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await shelfModel.updateShelf(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'shelf.update', description: 'Updated shelf', entity_type: 'shelf', entity_id: req.params.id });
    res.json({ success: true, message: 'Shelf updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await shelfModel.deleteShelf(req.params.id);
    res.json({ success: true, message: 'Shelf deleted.' });
  } catch (err) { next(err); }
}

module.exports = { list, create, update, remove };
