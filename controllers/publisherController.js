const publisherModel = require('../models/Publisher');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await publisherModel.listPublishers(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const pub = await publisherModel.getPublisherById(req.params.id);
    if (!pub) { const err = new Error('Publisher not found.'); err.statusCode = 404; throw err; }
    res.json({ success: true, data: pub });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await publisherModel.createPublisher(req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'publisher.create', description: 'Created publisher', entity_type: 'publisher', entity_id: id });
    res.status(201).json({ success: true, message: 'Publisher created.', publisher_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await publisherModel.updatePublisher(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'publisher.update', description: 'Updated publisher', entity_type: 'publisher', entity_id: req.params.id });
    res.json({ success: true, message: 'Publisher updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await publisherModel.deletePublisher(req.params.id);
    res.json({ success: true, message: 'Publisher deleted.' });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove };
