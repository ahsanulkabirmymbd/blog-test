const express = require('express');
const router = express.Router();
const db = require('../models/database');

router.get('/:id', async (req, res) => {
  try {
    const articleId = req.params.id;

    // Validate ID is a number
    if (isNaN(articleId)) {
      return res.status(404).render('pages/404', {
        title: 'Article Not Found',
        url: req.url,
        messages: { error: 'Invalid article ID' }
      });
    }

    // Query single article from database
    const [articles] = await db.pool.query(
      'SELECT id, title, content, featured_image, author, created_at, updated_at FROM articles WHERE id = ?',
      [articleId]
    );

    // Check if article exists
    if (articles.length === 0) {
      return res.status(404).render('pages/404', {
        title: 'Article Not Found',
        url: req.url,
        messages: { error: 'Article not found' }
      });
    }

    const article = articles[0];

    // Render article page
    res.render('pages/article', {
      title: article.title,
      article: article,
      messages: req.query
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;