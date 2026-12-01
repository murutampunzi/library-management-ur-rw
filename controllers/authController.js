const jwt = require('jsonwebtoken');
const { getPool } = require('../config/db');
const { findByEmail, findById, comparePassword, recordLogin, incrementFailedAttempts, lockAccount, getUserPermissions, updatePassword } = require('../models/User');
const { createToken, getToken, markTokenUsed, deleteExpiredTokens } = require('../models/PasswordResetToken');
const { createAuditLog } = require('../models/AuditLog');
const crypto = require('crypto');

const ACCESS_TTL = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_TTL = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

function generateTokens(user) {
  const payload = { id: user.user_id, userId: user.user_id, email: user.email, role: user.role_name };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: ACCESS_TTL });
  const refreshToken = jwt.sign({ id: user.user_id }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL });
  return { accessToken, refreshToken };
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      const err = new Error('Email and password are required.');
      err.statusCode = 400;
      throw err;
    }
    const user = await findByEmail(email);
    if (!user) {
      const err = new Error('Invalid credentials.');
      err.statusCode = 401;
      throw err;
    }
    if (user.is_suspended || !user.is_active) {
      const err = new Error('Account is deactivated or suspended.');
      err.statusCode = 403;
      throw err;
    }
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      const err = new Error('Account is locked due to multiple failed attempts.');
      err.statusCode = 403;
      throw err;
    }
    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      await incrementFailedAttempts(user.user_id);
      const err = new Error('Invalid credentials.');
      err.statusCode = 401;
      throw err;
    }
    await recordLogin(user.user_id);
    const permissions = await getUserPermissions(user.user_id);
    const { accessToken, refreshToken } = generateTokens({ ...user, role_name: user.role_name });
    const ip = req.ip || req.connection.remoteAddress;
    await createAuditLog({
      user_id: user.user_id,
      action_type: 'login',
      description: 'User logged in',
      entity_type: 'user',
      entity_id: user.user_id,
      ip_address: ip,
      user_agent: req.get('User-Agent') || null,
    });
    res.cookie('access_token', accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 15 * 60 * 1000 });
    res.cookie('refresh_token', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ success: true, message: 'Login successful', user: { id: user.user_id, username: user.username, email: user.email, role: user.role_name, permissions }, accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    if (req.user) {
      const ip = req.ip || req.connection.remoteAddress;
      await createAuditLog({
        user_id: req.user.id,
        action_type: 'logout',
        description: 'User logged out',
        entity_type: 'user',
        entity_id: req.user.id,
        ip_address: ip,
        user_agent: req.get('User-Agent') || null,
      });
    }
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, logout };

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) {
      const err = new Error('Email is required.');
      err.statusCode = 400;
      throw err;
    }
    const user = await findByEmail(email);
    if (!user) {
      return res.json({ success: true, message: 'If the email exists, a reset link has been sent.' });
    }
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await createToken(user.user_id, token, expiresAt);
    await deleteExpiredTokens();
    res.json({ success: true, message: 'Password reset token generated.', token });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      const err = new Error('Token and new password are required.');
      err.statusCode = 400;
      throw err;
    }
    const reset = await getToken(token);
    if (!reset) {
      const err = new Error('Invalid or expired token.');
      err.statusCode = 400;
      throw err;
    }
    if (new Date(reset.expires_at) < new Date()) {
      const err = new Error('Token has expired.');
      err.statusCode = 400;
      throw err;
    }
    await updatePassword(reset.user_id, newPassword);
    await markTokenUsed(reset.token_id);
    res.json({ success: true, message: 'Password reset successful.' });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      const err = new Error('Refresh token required.');
      err.statusCode = 400;
      throw err;
    }
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await findById(decoded.id);
    if (!user || !user.is_active || user.is_suspended) {
      const err = new Error('Invalid user.');
      err.statusCode = 401;
      throw err;
    }
    const { accessToken } = generateTokens({ ...user, role_name: user.role_name });
    res.json({ success: true, accessToken });
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      err.statusCode = 401;
      err.message = 'Invalid refresh token.';
    }
    next(err);
  }
}

module.exports = { ...module.exports, forgotPassword, resetPassword, refresh };

