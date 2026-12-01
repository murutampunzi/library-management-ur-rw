const settingModel = require('../models/Setting');
const { createAuditLog } = require('../models/AuditLog');

async function getAll(req, res, next) {
  try {
    const settings = await settingModel.getAllSettings();
    res.json({ success: true, data: settings });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const { key, value, type } = req.body;
    await settingModel.updateSetting(key, value, type, req.user.id);
    await createAuditLog({ user_id: req.user.id, action_type: 'setting.update', description: 'Updated setting', entity_type: 'setting', entity_id: key });
    res.json({ success: true, message: 'Setting updated.' });
  } catch (err) { next(err); }
}

module.exports = { getAll, update };
