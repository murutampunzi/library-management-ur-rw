const { getPool } = require('../config/db');

/** List members with optional filters and pagination */
async function listMembers({ search, status, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];

  if (search) {
    where += ` AND (m.first_name LIKE ? OR m.last_name LIKE ? OR m.email LIKE ? OR m.membership_number LIKE ?)`;
    const term = `%${search}%`;
    params.push(term, term, term, term);
  }
  if (status) {
    where += ` AND m.account_status = ?`;
    params.push(status);
  }

  const [rows] = await pool.query(
    `SELECT m.*, u.user_id AS system_user_id
     FROM members m
     LEFT JOIN users u ON m.user_id = u.user_id
     ${where}
     ORDER BY m.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM members m ${where}`,
    params
  );

  return {
    members: rows,
    total: countRows[0].total,
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
  };
}

/** Get member by id */
async function getMemberById(id) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT m.*, u.user_id AS system_user_id, u.email AS system_email
     FROM members m
     LEFT JOIN users u ON m.user_id = u.user_id
     WHERE m.member_id = ?`,
    [id]
  );
  return rows[0] || null;
}

/** Get member by membership number */
async function getMemberByMembershipNumber(membershipNumber) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT * FROM members WHERE membership_number = ?`,
    [membershipNumber]
  );
  return rows[0] || null;
}

/** Create a member */
async function createMember(data) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO members
     (membership_number, user_id, first_name, last_name, email, phone, address,
      date_of_birth, gender, profile_photo, membership_type, registration_date,
      expiration_date, account_status, borrowing_limit, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.membership_number, data.user_id, data.first_name, data.last_name,
      data.email, data.phone, data.address, data.date_of_birth, data.gender,
      data.profile_photo, data.membership_type, data.registration_date,
      data.expiration_date, data.account_status || 'active',
      data.borrowing_limit || 5, data.created_by,
    ]
  );
  return result.insertId;
}

/** Update a member */
async function updateMember(id, data) {
  const pool = getPool();
  await pool.query(
    `UPDATE members SET
     first_name=?, last_name=?, email=?, phone=?, address=?, date_of_birth=?,
     gender=?, profile_photo=?, membership_type=?, expiration_date=?,
     account_status=?, borrowing_limit=?, updated_at=CURRENT_TIMESTAMP
     WHERE member_id=?`,
    [
      data.first_name, data.last_name, data.email, data.phone, data.address,
      data.date_of_birth, data.gender, data.profile_photo, data.membership_type,
      data.expiration_date, data.account_status, data.borrowing_limit, id,
    ]
  );
}

/** Deactivate/activate a member */
async function setMemberStatus(id, status) {
  const pool = getPool();
  await pool.query(
    `UPDATE members SET account_status = ?, updated_at = CURRENT_TIMESTAMP WHERE member_id = ?`,
    [status, id]
  );
}

/** Delete a member (only if no active borrowings or outstanding fines) */
async function deleteMember(id) {
  const pool = getPool();
  const [active] = await pool.query(
    `SELECT COUNT(*) AS cnt FROM borrowings WHERE member_id = ? AND status = 'active'`,
    [id]
  );
  if (active[0].cnt > 0) {
    const err = new Error('Cannot delete member with active borrowings.');
    err.statusCode = 400;
    throw err;
  }
  const [fines] = await pool.query(
    `SELECT COUNT(*) AS cnt FROM fines WHERE member_id = ? AND status = 'unpaid'`,
    [id]
  );
  if (fines[0].cnt > 0) {
    const err = new Error('Cannot delete member with unpaid fines.');
    err.statusCode = 400;
    throw err;
  }
  await pool.query(`DELETE FROM members WHERE member_id = ?`, [id]);
}

module.exports = {
  ...module.exports,
  createMember,
  updateMember,
  setMemberStatus,
  deleteMember,
};

/** Get member's borrowing history */
async function getMemberBorrowings(memberId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT b.*, bi.borrowing_item_id, bi.copy_id, bc.copy_code, bc.barcode,
            bk.title AS book_title, bk.book_code
     FROM borrowings b
     JOIN borrowing_items bi ON bi.borrowing_id = b.borrowing_id
     JOIN book_copies bc ON bc.copy_id = bi.copy_id
     JOIN books bk ON bk.book_id = bc.book_id
     WHERE b.member_id = ?
     ORDER BY b.issue_date DESC`,
    [memberId]
  );
  return rows;
}

/** Get member's outstanding fines */
async function getMemberOutstandingFines(memberId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT * FROM fines WHERE member_id = ? AND status IN ('unpaid','partially_paid') ORDER BY issued_at DESC`,
    [memberId]
  );
  return rows;
}

/** Update member fine totals */
async function updateMemberFines(memberId, totalFines, outstandingFines) {
  const pool = getPool();
  await pool.query(
    `UPDATE members SET total_fines = ?, outstanding_fines = ?, updated_at = CURRENT_TIMESTAMP WHERE member_id = ?`,
    [totalFines, outstandingFines, memberId]
  );
}

/** Increment current borrowed count */
async function incrementBorrowedCount(memberId) {
  const pool = getPool();
  await pool.query(
    `UPDATE members SET current_borrowed_count = current_borrowed_count + 1, updated_at = CURRENT_TIMESTAMP WHERE member_id = ?`,
    [memberId]
  );
}

/** Decrement current borrowed count */
async function decrementBorrowedCount(memberId) {
  const pool = getPool();
  await pool.query(
    `UPDATE members SET current_borrowed_count = GREATEST(0, current_borrowed_count - 1), updated_at = CURRENT_TIMESTAMP WHERE member_id = ?`,
    [memberId]
  );
}

/** Check if member can borrow (active, under limit, no excessive fines) */
async function checkBorrowingEligibility(memberId) {
  const member = await getMemberById(memberId);
  if (!member) return { eligible: false, reason: 'Member not found.' };
  if (member.account_status !== 'active') {
    return { eligible: false, reason: 'Membership is not active.' };
  }
  if (member.current_borrowed_count >= member.borrowing_limit) {
    return { eligible: false, reason: 'Borrowing limit reached.' };
  }
  return { eligible: true, member };
}

module.exports = {
  ...module.exports,
  getMemberBorrowings,
  getMemberOutstandingFines,
  updateMemberFines,
  incrementBorrowedCount,
  decrementBorrowedCount,
  checkBorrowingEligibility,
};

