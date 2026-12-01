const borrowingModel = require('../models/Borrowing');
const memberModel = require('../models/Member');
const copyModel = require('../models/Copy');
const fineModel = require('../models/Fine');
const notificationModel = require('../models/Notification');
const { createAuditLog } = require('../models/AuditLog');
const { getSetting } = require('../models/Setting');

async function list(req, res, next) {
  try {
    const result = await borrowingModel.listBorrowings(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const borrowing = await borrowingModel.getBorrowingById(req.params.id);
    if (!borrowing) { const err = new Error('Borrowing not found.'); err.statusCode = 404; throw err; }
    const items = await borrowingModel.getBorrowingItems(req.params.id);
    res.json({ success: true, data: { ...borrowing, items } });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  let conn;
  try {
    const { member_id, items, due_date, notes } = req.body;
    if (!member_id || !items || !Array.isArray(items) || items.length === 0) {
      const err = new Error('Member and items are required.'); err.statusCode = 400; throw err;
    }
    const eligibility = await memberModel.checkBorrowingEligibility(member_id);
    if (!eligibility.eligible) {
      const err = new Error(eligibility.reason); err.statusCode = 400; throw err;
    }
    const pool = require('../config/db').getPool();
    conn = await pool.getConnection();
    await conn.beginTransaction();
    const borrowingId = await borrowingModel.createBorrowing({ member_id, librarian_id: req.user.id, due_date, notes });
    for (const item of items) {
      const copy = await copyModel.getCopyById(item.copy_id);
      if (!copy || copy.status !== 'available') {
        const err = new Error(`Copy ${item.copy_id} not available.`); err.statusCode = 400; throw err;
      }
      await borrowingModel.addBorrowingItem({ borrowing_id: borrowingId, copy_id: item.copy_id, due_date });
      await copyModel.setCopyStatus(item.copy_id, 'borrowed');
      await conn.query(`UPDATE books SET borrowed_copies = borrowed_copies + 1, available_copies = GREATEST(0, available_copies - 1) WHERE book_id = ?`, [copy.book_id]);
    }
    await memberModel.incrementBorrowedCount(member_id);
    await conn.commit();
    await createAuditLog({ user_id: req.user.id, action_type: 'borrowing.create', description: 'Issued books', entity_type: 'borrowing', entity_id: borrowingId });
    res.status(201).json({ success: true, message: 'Books issued.', borrowing_id: borrowingId });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    next(err);
  } finally {
    if (conn) conn.release();
  }
}

async function getActiveOverdue(req, res, next) {
  try {
    const rows = await borrowingModel.getActiveBorrowings();
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, getActiveOverdue };
