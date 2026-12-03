const sql = require('mssql');
const dbConfig = '../dbConfig';

// 1. Get all books (with optional title search)
async function getAllBooks(title) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book';
    if (title) {
      query += " WHERE Title LIKE '%' + @title + '%'";
      request.input('title', sql.VarChar(200), title);
    }
    const result = await request.query(query);
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

// 2. Get one book by ISBN
async function getBookByIsbn(isbn) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input('isbn', sql.Char(10), isbn);
    const result = await request.query(
      'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn'
    );
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

// 3. Create a new book and its author (Transaction)
async function createBook(bookData, authorId) {
  let connection;
  let transaction;
  try {
    connection = await sql.connect(dbConfig);
    transaction = new sql.Transaction(connection);
    await transaction.begin();

    const bookRequest = transaction.request();
    bookRequest.input('isbn', sql.Char(10), bookData.isbn);
    bookRequest.input('title', sql.VarChar(200), bookData.title);
    bookRequest.input('yearPublish', sql.Char(4), bookData.yearPublish);
    bookRequest.input('publisherId', sql.SmallInt, bookData.publisherId);
    bookRequest.input('bookCat', sql.Char(2), bookData.bookCat);
    
    const bookResult = await bookRequest.query(
      'INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) ' +
      'OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)'
    );

    const authorRequest = transaction.request();
    authorRequest.input('isbn', sql.Char(10), bookData.isbn);
    authorRequest.input('authorId', sql.SmallInt, authorId);
    await authorRequest.query(
      'INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)'
    );

    await transaction.commit();
    return bookResult.recordset[0];
  } catch (err) {
    if (transaction) {
      try {
        await transaction.rollback();
      } catch (rollbackErr) {
        console.error(rollbackErr);
      }
    }
    throw err; // Throw error back to controller
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  getAllBooks,
  getBookByIsbn,
  createBook
};