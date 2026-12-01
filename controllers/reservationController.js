const reservationModel = require('../models/Reservation');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await reservationModel.listReservations(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await reservationModel.createReservation({ ...req.body });
    await createAuditLog({ user_id: req.user.id, action_type: 'reservation.create', description: 'Created reservation', entity_type: 'reservation', entity_id: id });
    res.status(201).json({ success: true, message: 'Reservation created.', reservation_id: id });
  } catch (err) { next(err); }
}

async function cancel(req, res, next) {
  try {
    await reservationModel.cancelReservation(req.params.id);
    await createAuditLog({ user_id: req.user.id, action_type: 'reservation.cancel', description: 'Cancelled reservation', entity_type: 'reservation', entity_id: req.params.id });
    res.json({ success: true, message: 'Reservation cancelled.' });
  } catch (err) { next(err); }
}

module.exports = { list, create, cancel };
