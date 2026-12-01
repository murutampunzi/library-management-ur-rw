const dashboardModel = require('../models/Dashboard');

async function adminStats(req, res, next) {
  try {
    const stats = await dashboardModel.getAdminStats();
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
}

async function librarianStats(req, res, next) {
  try {
    const stats = await dashboardModel.getLibrarianStats();
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
}

async function memberStats(req, res, next) {
  try {
    const stats = await dashboardModel.getMemberDashboardStats(req.user.id);
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
}

module.exports = { adminStats, librarianStats, memberStats };
