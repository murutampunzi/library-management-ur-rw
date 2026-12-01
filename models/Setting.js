const { getPool } = require('../config/db');

async function getAllSettings() {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM library_settings`);
  const settings = {};
  rows.forEach((row) => {
    let value = row.setting_value;
    if (row.setting_type === 'number') value = Number(value);
    if (row.setting_type === 'boolean') value = value === '1' || value === true;
    if (row.setting_type === 'json') {
      try { value = JSON.parse(value); } catch { /* keep raw */ }
    }
    settings[row.setting_key] = value;
  });
  return settings;
}

async function getSetting(key) {
  const pool = getPool();
  const [rows] = await pool.query(`SELECT * FROM library_settings WHERE setting_key = ?`, [key]);
  return rows[0] || null;
}

async function updateSetting(key, value, type, updatedBy) {
  const pool = getPool();
  const strValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
  const [existing] = await pool.query(`SELECT setting_id FROM library_settings WHERE setting_key = ?`, [key]);
  if (existing.length > 0) {
    await pool.query(`UPDATE library_settings SET setting_value = ?, setting_type = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE setting_key = ?`, [strValue, type, updatedBy, key]);
  } else {
    await pool.query(`INSERT INTO library_settings (setting_key, setting_value, setting_type, updated_by) VALUES (?, ?, ?, ?)`, [key, strValue, type, updatedBy]);
  }
  return true;
}

module.exports = {
  getAllSettings,
  getSetting,
  updateSetting,
};
