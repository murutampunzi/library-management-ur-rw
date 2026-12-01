const copyModel = require('../models/Copy');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await copyModel.listCopies(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await copyModel.createCopy(req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'copy.create', description: 'Created book copy', entity_type: 'copy', entity_id: id });
    res.status(201).json({ success: true, message: 'Copy created.', copy_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await copyModel.updateCopy(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'copy.update', description: 'Updated book copy', entity_type: 'copy', entity_id: req.params.id });
    res.json({ success: true, message: 'Copy updated.' });
  } catch (err) { next(err); }
}

async function setStatus(req, res, next) {
  try {
    await copyModel.setCopyStatus(req.params.id, req.body.status);
    res.json({ success: true, message: 'Copy status updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await copyModel.deleteCopy(req.params.id);
    res.json({ success: true, message: 'Copy deleted.' });
  } catch (err) { next(err); }
}

module.exports = { list, create, update, setStatus, remove };
