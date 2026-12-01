const { getPool } = require('../config/db');

/** List books with optional filters, pagination */
async function listBooks({ search, category, author, status, page = 1, limit = 20 }) {
  const pool = getPool();
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  let where = 'WHERE b.is_active = 1';
  const params = [];

  if (search) {
    where += ` AND (b.title LIKE ? OR b.isbn LIKE ? OR b.book_code LIKE ?)`;
    const term = `%${search}%`;
    params.push(term, term, term);
  }
  if (category) {
    where += ` AND b.category_id = ?`;
    params.push(category);
  }
  if (author) {
    where += ` AND b.author_id = ?`;
    params.push(author);
  }
  if (status === 'available') {
    where += ` AND b.available_copies > 0`;
  } else if (status === 'borrowed') {
    where += ` AND b.borrowed_copies > 0`;
  }

  const [rows] = await pool.query(
    `SELECT b.*, a.name AS author_name, p.name AS publisher_name, c.name AS category_name
     FROM books b
     LEFT JOIN authors a ON b.author_id = a.author_id
     LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
     LEFT JOIN categories c ON b.category_id = c.category_id
     ${where}
     ORDER BY b.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit, 10), offset]
  );

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM books b ${where}`,
    params
  );

  return {
    books: rows,
    total: countRows[0].total,
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
  };
}

/** Get single book by id */
async function getBookById(id) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT b.*, a.name AS author_name, p.name AS publisher_name, c.name AS category_name
     FROM books b
     LEFT JOIN authors a ON b.author_id = a.author_id
     LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
     LEFT JOIN categories c ON b.category_id = c.category_id
     WHERE b.book_id = ?`,
    [id]
  );
  return rows[0] || null;
}

/** Create a new book */
async function createBook(data) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO books
     (book_code, isbn, title, author_id, publisher_id, category_id, publication_year,
      edition, language, description, cover_image, shelf_location, rack_number,
      total_copies, available_copies, borrowed_copies, damaged_copies, lost_copies,
      missing_copies, withdrawn_copies, book_condition, registration_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.book_code, data.isbn, data.title, data.author_id, data.publisher_id,
      data.category_id, data.publication_year, data.edition, data.language,
      data.description, data.cover_image, data.shelf_location, data.rack_number,
      data.total_copies, data.available_copies, data.borrowed_copies,
      data.damaged_copies, data.lost_copies, data.missing_copies,
      data.withdrawn_copies, data.book_condition, data.registration_date,
      data.created_by,
    ]
  );
  return result.insertId;
}

/** Update a book */
async function updateBook(id, data) {
  const pool = getPool();
  await pool.query(
    `UPDATE books SET
     isbn=?, title=?, author_id=?, publisher_id=?, category_id=?, publication_year=?,
     edition=?, language=?, description=?, cover_image=?, shelf_location=?,
     rack_number=?, total_copies=?, available_copies=?, borrowed_copies=?,
     damaged_copies=?, lost_copies=?, missing_copies=?, withdrawn_copies=?,
     book_condition=?, updated_at=CURRENT_TIMESTAMP
     WHERE book_id=?`,
    [
      data.isbn, data.title, data.author_id, data.publisher_id, data.category_id,
      data.publication_year, data.edition, data.language, data.description,
      data.cover_image, data.shelf_location, data.rack_number, data.total_copies,
      data.available_copies, data.borrowed_copies, data.damaged_copies,
      data.lost_copies, data.missing_copies, data.withdrawn_copies,
      data.book_condition, id,
    ]
  );
}

/** Delete a book (only if no active borrowings) */
async function deleteBook(id) {
  const pool = getPool();
  const [active] = await pool.query(
    `SELECT COUNT(*) AS cnt FROM borrowing_items bi
     JOIN borrowings b ON bi.borrowing_id = b.borrowing_id
     WHERE bi.copy_id IN (SELECT copy_id FROM book_copies WHERE book_id = ?)
       AND b.status = 'active'`,
    [id]
  );
  if (active[0].cnt > 0) {
    const err = new Error('Cannot delete book with active borrowings.');
    err.statusCode = 400;
    throw err;
  }
  await pool.query(`DELETE FROM book_categories WHERE book_id = ?`, [id]);
  await pool.query(`DELETE FROM book_copies WHERE book_id = ?`, [id]);
  await pool.query(`DELETE FROM books WHERE book_id = ?`, [id]);
}

/** Get copies for a book */
async function getCopies(bookId) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT * FROM book_copies WHERE book_id = ? ORDER BY copy_code`,
    [bookId]
  );
  return rows;
}

/** Search books for autocomplete/suggestions */
async function searchBooks(query, limit = 10) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT book_id, book_code, isbn, title, author_id, publisher_id, available_copies
     FROM books
     WHERE is_active = 1 AND (title LIKE ? OR isbn LIKE ? OR book_code LIKE ?)
     LIMIT ?`,
    [`%${query}%`, `%${query}%`, `%${query}%`, parseInt(limit, 10)]
  );
  return rows;
}

module.exports = {
  listBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getCopies,
  searchBooks,
};
