const notificationModel = require('../models/Notification');

async function list(req, res, next) {
  try {
    const filter = { ...req.query };
    if (req.user.role === 'member') filter.member_id = req.user.userId;
    const result = await notificationModel.listNotifications(filter);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function markRead(req, res, next) {
  try {
    await notificationModel.markNotificationRead(req.params.id);
    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) { next(err); }
}

async function unreadCount(req, res, next) {
  try {
    const count = await notificationModel.getUnreadCount(req.user.userId);
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
}

module.exports = { list, markRead, unreadCount };
