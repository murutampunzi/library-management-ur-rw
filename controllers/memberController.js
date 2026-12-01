const memberModel = require('../models/Member');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await memberModel.listMembers(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const member = await memberModel.getMemberById(req.params.id);
    if (!member) { const err = new Error('Member not found.'); err.statusCode = 404; throw err; }
    res.json({ success: true, data: member });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await memberModel.createMember({ ...req.body, created_by: req.user.id });
    const member = await memberModel.getMemberById(id);
    await createAuditLog({ user_id: req.user.id, action_type: 'member.create', description: 'Registered member', entity_type: 'member', entity_id: id });
    res.status(201).json({ success: true, message: 'Member registered.', data: member });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await memberModel.updateMember(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'member.update', description: 'Updated member', entity_type: 'member', entity_id: req.params.id });
    res.json({ success: true, message: 'Member updated.' });
  } catch (err) { next(err); }
}

async function setStatus(req, res, next) {
  try {
    await memberModel.setMemberStatus(req.params.id, req.body.account_status);
    await createAuditLog({ user_id: req.user.id, action_type: 'member.status', description: 'Changed member status', entity_type: 'member', entity_id: req.params.id });
    res.json({ success: true, message: 'Member status updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await memberModel.deleteMember(req.params.id);
    res.json({ success: true, message: 'Member deleted.' });
  } catch (err) { next(err); }
}

async function borrowings(req, res, next) {
  try {
    const rows = await memberModel.getMemberBorrowings(req.params.id);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

async function fines(req, res, next) {
  try {
    const rows = await memberModel.getMemberOutstandingFines(req.params.id);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, setStatus, remove, borrowings, fines };
