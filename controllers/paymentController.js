const paymentModel = require('../models/Payment');
const fineModel = require('../models/Fine');
const memberModel = require('../models/Member');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await paymentModel.listPayments(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { member_id, fine_id, amount, payment_method, payment_reference, receipt_number, notes } = req.body;
    const id = await paymentModel.createPayment({ member_id, fine_id, amount, payment_method, payment_reference, receipt_number, recorded_by: req.user.id, notes });
    if (fine_id) {
      const fine = await fineModel.getFineByCode(fine_id);
      if (fine) await fineModel.updateFineStatus(fine.fine_id, 'paid');
    }
    await createAuditLog({ user_id: req.user.id, action_type: 'payment.create', description: 'Recorded payment', entity_type: 'payment', entity_id: id });
    res.status(201).json({ success: true, message: 'Payment recorded.', payment_id: id });
  } catch (err) { next(err); }
}

module.exports = { list, create };
