const authorModel = require('../models/Author');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await authorModel.listAuthors(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const author = await authorModel.getAuthorById(req.params.id);
    if (!author) { const err = new Error('Author not found.'); err.statusCode = 404; throw err; }
    res.json({ success: true, data: author });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await authorModel.createAuthor(req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'author.create', description: 'Created author', entity_type: 'author', entity_id: id });
    res.status(201).json({ success: true, message: 'Author created.', author_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await authorModel.updateAuthor(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'author.update', description: 'Updated author', entity_type: 'author', entity_id: req.params.id });
    res.json({ success: true, message: 'Author updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await authorModel.deleteAuthor(req.params.id);
    res.json({ success: true, message: 'Author deleted.' });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove };
