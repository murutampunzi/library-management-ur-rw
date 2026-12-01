const returnModel = require('../models/Return');
const borrowingModel = require('../models/Borrowing');
const memberModel = require('../models/Member');
const copyModel = require('../models/Copy');
const fineModel = require('../models/Fine');
const { createAuditLog } = require('../models/AuditLog');
const { getSetting } = require('../models/Setting');

async function list(req, res, next) {
  try {
    const result = await returnModel.listReturns(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function processReturn(req, res, next) {
  let conn;
  try {
    const { borrowing_item_id, condition_on_return, notes } = req.body;
    const pool = require('../config/db').getPool();
    conn = await pool.getConnection();
    await conn.beginTransaction();
    const item = await conn.query(`SELECT bi.*, b.member_id, b.librarian_id, bk.title AS book_title FROM borrowing_items bi JOIN borrowings b ON bi.borrowing_id = b.borrowing_id JOIN books bk ON (SELECT book_id FROM book_copies WHERE copy_id = bi.copy_id) = bk.book_id WHERE bi.borrowing_item_id = ?`, [borrowing_item_id]);
    if (!item[0] || item[0].length === 0) { const err = new Error('Borrowing item not found.'); err.statusCode = 404; throw err; }
    const it = item[0][0];
    const now = new Date();
    let overdueDays = 0;
    if (now > new Date(it.due_date)) {
      overdueDays = Math.ceil((now - new Date(it.due_date)) / (1000 * 60 * 60 * 24));
    }
    let fineAmount = 0;
    if (overdueDays > 0) {
      const setting = await getSetting('daily_fine_rate');
      const dailyRate = setting ? parseFloat(setting.setting_value) : 0.5;
      fineAmount = overdueDays * dailyRate;
    }
    await conn.query(`UPDATE borrowing_items SET status = 'returned', condition_on_return = ?, return_date = NOW(), fine_amount = ?, updated_at = CURRENT_TIMESTAMP WHERE borrowing_item_id = ?`, [condition_on_return, fineAmount, borrowing_item_id]);
    await copyModel.setCopyStatus(it.copy_id, 'available');
    await conn.query(`UPDATE books SET borrowed_copies = GREATEST(0, borrowed_copies - 1), available_copies = available_copies + 1 WHERE book_id = (SELECT book_id FROM book_copies WHERE copy_id = ?)`, [it.copy_id]);
    if (fineAmount > 0) {
      await conn.query(`INSERT INTO fines (fine_code, member_id, borrowing_item_id, type, amount, description, status, issued_by) VALUES (?, ?, ?, 'overdue', ?, ?, 'unpaid', ?)`, [`FINE-${Date.now()}`, it.member_id, borrowing_item_id, fineAmount, `Overdue fine for ${it.book_title}`, req.user.id]);
    }
    await memberModel.decrementBorrowedCount(it.member_id);
    await conn.commit();
    await createAuditLog({ user_id: req.user.id, action_type: 'return.process', description: 'Processed book return', entity_type: 'borrowing_item', entity_id: borrowing_item_id });
    res.json({ success: true, message: 'Book returned.', overdue_days: overdueDays, fine_amount: fineAmount });
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    next(err);
  } finally {
    if (conn) conn.release();
  }
}

module.exports = { list, processReturn };
