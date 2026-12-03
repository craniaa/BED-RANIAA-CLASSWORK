const bookModel = require('../models/bookModel');

async function getAllBooks(req, res) {
  const { title } = req.query;
  try {
    const books = await bookModel.getAllBooks(title);
    return res.status(200).json(books);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}

async function getBookByIsbn(req, res) {
  const isbn = req.params.isbn;
  try {
    const book = await bookModel.getBookByIsbn(isbn);
    if (!book) {
      return res.status(404).json({ error: 'Not found' });
    }
    return res.status(200).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function createBook(req, res) {
  const { isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body;
  try {
    const newBook = await bookModel.createBook(
      { isbn, title, yearPublish, publisherId, bookCat },
      authorId
    );
    return res.status(201).json(newBook);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

module.exports = {
  getAllBooks,
  getBookByIsbn,
  createBook
};