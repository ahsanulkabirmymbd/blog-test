const express = require('express');
const router = express.Router();
const db = require('../../models/database');
const { authenticateApi } = require('../../models/auth');

router.get('/:id', async (req, res) => {
  try {
    const articleId = req.params.id;

    // Validate ID is a number
    if (isNaN(articleId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid article ID',
        message: 'Article ID must be a number'
      });
    }

    // Query single article from database
    const [articles] = await db.pool.query(
      'SELECT id, title, content, featured_image, author, created_at, updated_at FROM articles WHERE id = ?',
      [articleId]
    );

    // Check if article exists
    if (articles.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Article not found',
        message: `No article found with ID: ${articleId}`
      });
    }

    // Return article as JSON
    res.json({
      success: true,
      data: articles[0]
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch article',
      message: error.message
    });
  }
});

router.get('/', async (req, res) => {
    // Return error as JSON
    res.json({
      success: false,
      data: null,
      message: 'Article ID is required. Please provide an ID in the URL, e.g., /api/article/1'
    });
});

router.post('/', authenticateApi, async (req, res) => {
  try {
    const { title, content, featured_image, author } = req.body;

    // Validate required fields
    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Title is required'
      });
    }

    // Insert new article into database
    const [result] = await db.pool.query(
      'INSERT INTO articles (title, content, featured_image, author) VALUES (?, ?, ?, ?)',
      [title.trim(), content || null, featured_image || null, author || null]
    );

    // Return success response with new article ID
    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: {
        id: result.insertId,
        title: title.trim(),
        content: content || null,
        featured_image: featured_image || null,
        author: author || null
      }
    });
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create article',
      message: error.message
    });
  }
});

router.put('/:id', authenticateApi, async (req, res) => {
  try {
    const articleId = parseInt(req.params.id, 10);
    const { title, content, featured_image, author } = req.body;

    if (Number.isNaN(articleId) || articleId < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid article ID',
        message: 'Article ID must be a positive number'
      });
    }

    const updates = [];
    const values = [];

    if (Object.prototype.hasOwnProperty.call(req.body, 'title')) {
      if (!title || title.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: 'Title cannot be empty'
        });
      }

      updates.push('title = ?');
      values.push(title.trim());
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'content')) {
      updates.push('content = ?');
      values.push(content || null);
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'featured_image')) {
      updates.push('featured_image = ?');
      values.push(featured_image || null);
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'author')) {
      updates.push('author = ?');
      values.push(author || null);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Provide at least one field to update: title, content, featured_image, or author'
      });
    }

    const [existingArticle] = await db.pool.query(
      'SELECT id FROM articles WHERE id = ?',
      [articleId]
    );

    if (existingArticle.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Article not found',
        message: `No article found with ID: ${articleId}`
      });
    }

    values.push(articleId);

    await db.pool.query(
      `UPDATE articles SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const [articles] = await db.pool.query(
      'SELECT id, title, content, featured_image, author, created_at, updated_at FROM articles WHERE id = ?',
      [articleId]
    );

    return res.json({
      success: true,
      message: 'Article updated successfully',
      data: articles[0]
    });
  } catch (error) {
    console.error('Error updating article:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update article',
      message: error.message
    });
  }
});

module.exports = router;
