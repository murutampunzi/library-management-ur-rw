const announcementModel = require('../models/Announcement');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await announcementModel.listAnnouncements(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await announcementModel.createAnnouncement({ ...req.body, created_by: req.user.id });
    await createAuditLog({ user_id: req.user.id, action_type: 'announcement.create', description: 'Created announcement', entity_type: 'announcement', entity_id: id });
    res.status(201).json({ success: true, message: 'Announcement created.', announcement_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await announcementModel.updateAnnouncement(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'announcement.update', description: 'Updated announcement', entity_type: 'announcement', entity_id: req.params.id });
    res.json({ success: true, message: 'Announcement updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await announcementModel.deleteAnnouncement(req.params.id);
    res.json({ success: true, message: 'Announcement deleted.' });
  } catch (err) { next(err); }
}

module.exports = { list, create, update, remove };
