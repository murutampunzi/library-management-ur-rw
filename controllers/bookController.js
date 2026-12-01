const bookModel = require('../models/Book');
const copyModel = require('../models/Copy');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await bookModel.listBooks(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const book = await bookModel.getBookById(req.params.id);
    if (!book) {
      const err = new Error('Book not found.'); err.statusCode = 404; throw err;
    }
    const copies = await copyModel.listCopies({ book_id: book.book_id });
    res.json({ success: true, data: { ...book, copies } });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await bookModel.createBook({ ...req.body, created_by: req.user.id });
    const book = await bookModel.getBookById(id);
    await createAuditLog({ user_id: req.user.id, action_type: 'book.create', description: 'Created book', entity_type: 'book', entity_id: id });
    res.status(201).json({ success: true, message: 'Book created.', data: book });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await bookModel.updateBook(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'book.update', description: 'Updated book', entity_type: 'book', entity_id: req.params.id });
    res.json({ success: true, message: 'Book updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await bookModel.deleteBook(req.params.id);
    await createAuditLog({ user_id: req.user.id, action_type: 'book.delete', description: 'Deleted book', entity_type: 'book', entity_id: req.params.id });
    res.json({ success: true, message: 'Book deleted.' });
  } catch (err) { next(err); }
}

async function search(req, res, next) {
  try {
    const books = await bookModel.searchBooks(req.query.q || '', req.query.limit || 10);
    res.json({ success: true, data: books });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove, search };
