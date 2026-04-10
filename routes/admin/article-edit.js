const express = require('express');
const router = express.Router();
const db = require('../../models/database');

function getArticleAuthor(req) {
  return (req.session && (req.session.username || req.session.email)) || '';
}

router.get('/:id', async (req, res) => {
  try {
    const articleId = parseInt(req.params.id, 10);
    const currentAuthor = getArticleAuthor(req);

    if (Number.isNaN(articleId) || articleId < 1) {
      return res.status(400).render('pages/error', {
        title: 'Invalid Article',
        error: 'Article ID must be a positive integer'
      });
    }

    const [articles] = await db.pool.query(
      'SELECT id, title, content, featured_image, author FROM articles WHERE id = ?',
      [articleId]
    );

    if (articles.length === 0) {
      return res.status(404).render('pages/404', {
        title: 'Article Not Found',
        url: req.originalUrl
      });
    }

    res.render('pages/admin/article-edit', {
      layout: 'layouts/admin',
      title: 'Edit Article',
      currentAuthor,
      article: articles[0],
      error: null
    });
  } catch (error) {
    console.error('Error loading article edit page:', error);
    res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

router.post('/:id', async (req, res) => {
  const articleId = parseInt(req.params.id, 10);

  if (Number.isNaN(articleId) || articleId < 1) {
    return res.status(400).render('pages/error', {
      title: 'Invalid Article',
      error: 'Article ID must be a positive integer'
    });
  }

  const article = {
    id: articleId,
    title: req.body.title ? req.body.title.trim() : '',
    featured_image: req.body.featured_image ? req.body.featured_image.trim() : '',
    content: req.body.content ? req.body.content.trim() : ''
  };

  try {
    const currentAuthor = getArticleAuthor(req);

    if (!article.title) {
      return res.status(400).render('pages/admin/article-edit', {
        layout: 'layouts/admin',
        title: 'Edit Article',
        currentAuthor,
        article,
        error: 'Title is required.'
      });
    }

    const [existingArticle] = await db.pool.query(
      'SELECT id FROM articles WHERE id = ?',
      [articleId]
    );

    if (existingArticle.length === 0) {
      return res.status(404).render('pages/404', {
        title: 'Article Not Found',
        url: req.originalUrl
      });
    }

    await db.pool.query(
      'UPDATE articles SET title = ?, content = ?, featured_image = ?, author = ? WHERE id = ?',
      [
        article.title,
        article.content || null,
        article.featured_image || null,
        currentAuthor || null,
        articleId
      ]
    );

    res.redirect('/admin/articles?success=Article updated successfully');
  } catch (error) {
    console.error('Error updating admin article:', error);
    res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;
