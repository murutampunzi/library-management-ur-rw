const auditLogModel = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await auditLogModel.listAuditLogs(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

module.exports = { list };
