const fineModel = require('../models/Fine');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await fineModel.listFines(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const fine = await fineModel.getFineById(req.params.id);
    if (!fine) { const err = new Error('Fine not found.'); err.statusCode = 404; throw err; }
    res.json({ success: true, data: fine });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await fineModel.createFine({ ...req.body, issued_by: req.user.id });
    await createAuditLog({ user_id: req.user.id, action_type: 'fine.create', description: 'Created fine', entity_type: 'fine', entity_id: id });
    res.status(201).json({ success: true, message: 'Fine created.', fine_id: id });
  } catch (err) { next(err); }
}

async function updateStatus(req, res, next) {
  try {
    await fineModel.updateFineStatus(req.params.id, req.body.status, req.user.id, req.body.waiver_reason);
    await createAuditLog({ user_id: req.user.id, action_type: 'fine.update', description: 'Updated fine status', entity_type: 'fine', entity_id: req.params.id });
    res.json({ success: true, message: 'Fine status updated.' });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, updateStatus };
