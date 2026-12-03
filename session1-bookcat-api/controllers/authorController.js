const authorModel = require('../models/authorModel');

async function getAllAuthors(req, res) {
  try {
    const authors = await authorModel.getAllAuthors();
    return res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function getAuthorById(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: 'Invalid author id' });
  }
  try {
    const author = await authorModel.getAuthorById(authorId);
    if (!author) {
      return res.status(404).json({ error: 'Not found' });
    }
    return res.status(200).json(author);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function createAuthor(req, res) {
  try {
    const newAuthor = await authorModel.createAuthor(req.body.id, req.body.name);
    return res.status(201).json(newAuthor);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function updateAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: 'Invalid author id' });
  }
  try {
    const { author, rowsAffected } = await authorModel.updateAuthor(authorId, req.body.name);
    if (rowsAffected === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    return res.status(200).json(author);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

async function deleteAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: 'Invalid author id' });
  }
  try {
    const rowsAffected = await authorModel.deleteAuthor(authorId);
    if (rowsAffected === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    return res.status(200).json({ message: 'Author deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor
};