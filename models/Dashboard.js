const { getPool } = require('../config/db');

async function getAdminStats() {
  const pool = getPool();
  const getCount = (table, col = '*', extra = '') => pool.query(`SELECT COUNT(${col}) AS cnt FROM ${table} ${extra}`);
  const [
    [totalBooks], [totalAvailable], [totalBorrowed],
    [totalMembers], [totalLibrarians], [totalOverdue],
    [totalReserved], [outstandingFines], [finesCollected]
  ] = await Promise.all([
    getCount('books', '*', 'WHERE is_active = 1'),
    pool.query(`SELECT SUM(available_copies) AS cnt FROM books WHERE is_active = 1`),
    pool.query(`SELECT SUM(borrowed_copies) AS cnt FROM books WHERE is_active = 1`),
    getCount('members'),
    getCount('librarians'),
    pool.query(`SELECT COUNT(*) AS cnt FROM borrowings WHERE status = 'active' AND due_date < NOW()`),
    getCount('reservations', '*', "WHERE status = 'pending'"),
    pool.query(`SELECT SUM(outstanding_fines) AS cnt FROM members`),
    pool.query(`SELECT SUM(amount) AS cnt FROM payments`)
  ]);
  const toNum = (r) => (r && r.cnt !== null ? Number(r.cnt) : 0);
  return {
    total_books: toNum(totalBooks),
    total_available_books: toNum(totalAvailable),
    total_borrowed_books: toNum(totalBorrowed),
    total_members: toNum(totalMembers),
    total_librarians: toNum(totalLibrarians),
    total_overdue_books: toNum(totalOverdue),
    total_reserved_books: toNum(totalReserved),
    total_outstanding_fines: toNum(outstandingFines),
    total_fines_collected: toNum(finesCollected),
  };
}

async function getLibrarianStats() {
  const pool = getPool();
  const today = new Date().toISOString().split('T')[0];
  const [
    [issuedToday], [returnedToday], [overdueBooks],
    [pendingReservations], [recentMembers]
  ] = await Promise.all([
    pool.query(`SELECT COUNT(*) AS cnt FROM borrowings WHERE DATE(issue_date) = ?`, [today]),
    pool.query(`SELECT COUNT(*) AS cnt FROM borrowing_items WHERE DATE(return_date) = ? AND status = 'returned'`, [today]),
    pool.query(`SELECT COUNT(*) AS cnt FROM borrowings WHERE status = 'active' AND due_date < NOW()`),
    getCountWrapper(pool, "reservations", "*", "WHERE status = 'pending'"),
    pool.query(`SELECT * FROM members ORDER BY created_at DESC LIMIT 5`)
  ]);
  return {
    books_issued_today: issuedToday[0].cnt,
    books_returned_today: returnedToday[0].cnt,
    overdue_books: overdueBooks[0].cnt,
    pending_reservations: pendingReservations[0].cnt,
    recent_members: recentMembers,
  };
}

async function getCountWrapper(pool, table, col, extra) {
  return pool.query(`SELECT COUNT(${col}) AS cnt FROM ${table} ${extra}`);
}

async function getMemberDashboardStats(memberId) {
  const pool = getPool();
  const [
    [currentBorrowed], [borrowingHistory], [overdueBooks],
    [outstandingFines], [activeReservations]
  ] = await Promise.all([
    pool.query(`SELECT COUNT(*) AS cnt FROM borrowing_items bi JOIN borrowings b ON bi.borrowing_id = b.borrowing_id WHERE b.member_id = ? AND bi.status = 'active'`, [memberId]),
    pool.query(`SELECT b.*, bi.copy_id, bc.copy_code, bk.title AS book_title FROM borrowings b JOIN borrowing_items bi ON bi.borrowing_id = b.borrowing_id JOIN book_copies bc ON bc.copy_id = bi.copy_id JOIN books bk ON bk.book_id = bc.book_id WHERE b.member_id = ? ORDER BY b.issue_date DESC LIMIT 10`, [memberId]),
    pool.query(`SELECT COUNT(*) AS cnt FROM borrowing_items bi JOIN borrowings b ON bi.borrowing_id = b.borrowing_id WHERE b.member_id = ? AND bi.status = 'active' AND bi.due_date < NOW()`, [memberId]),
    pool.query(`SELECT SUM(outstanding_fines) AS cnt FROM members WHERE member_id = ?`, [memberId]),
    pool.query(`SELECT * FROM reservations WHERE member_id = ? AND status = 'pending'`, [memberId])
  ]);
  return {
    current_borrowed: currentBorrowed[0].cnt,
    borrowing_history: borrowingHistory,
    overdue_books: overdueBooks[0].cnt,
    outstanding_fines: Number(outstandingFines[0].cnt || 0),
    active_reservations: activeReservations,
  };
}

module.exports = {
  getAdminStats,
  getLibrarianStats,
  getMemberDashboardStats,
};
