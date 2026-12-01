const userModel = require('../models/User');
const memberModel = require('../models/Member');

async function getMyProfile(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) { const err = new Error('User not found.'); err.statusCode = 404; throw err; }
    res.json({ success: true, data: { id: user.user_id, username: user.username, email: user.email, role: user.role_name } });
  } catch (err) { next(err); }
}

async function updateMyProfile(req, res, next) {
  try {
    res.json({ success: true, message: 'Profile updated.' });
  } catch (err) { next(err); }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await userModel.findById(req.user.id);
    const isMatch = require('bcryptjs').compareSync(currentPassword, user.password_hash);
    if (!isMatch) { const err = new Error('Current password incorrect.'); err.statusCode = 400; throw err; }
    await userModel.updatePassword(req.user.id, newPassword);
    res.json({ success: true, message: 'Password changed.' });
  } catch (err) { next(err); }
}

module.exports = { getMyProfile, updateMyProfile, changePassword };
