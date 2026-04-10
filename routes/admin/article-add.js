const express = require('express');
const router = express.Router();
const db = require('../../models/database');

function getArticleAuthor(req) {
  return (req.session && (req.session.username || req.session.email)) || '';
}

router.get('/', (req, res) => {
  res.render('pages/admin/article-add', {
    layout: 'layouts/admin',
    title: 'Add Article',
    currentAuthor: getArticleAuthor(req),
    formData: {
      title: '',
      featured_image: '',
      content: ''
    },
    error: null
  });
});

router.post('/', async (req, res) => {
  try {
    const currentAuthor = getArticleAuthor(req);
    const formData = {
      title: req.body.title ? req.body.title.trim() : '',
      featured_image: req.body.featured_image ? req.body.featured_image.trim() : '',
      content: req.body.content ? req.body.content.trim() : ''
    };

    if (!formData.title) {
      return res.status(400).render('pages/admin/article-add', {
        layout: 'layouts/admin',
        title: 'Add Article',
        currentAuthor,
        formData,
        error: 'Title is required.'
      });
    }

    await db.pool.query(
      'INSERT INTO articles (title, content, featured_image, author) VALUES (?, ?, ?, ?)',
      [
        formData.title,
        formData.content || null,
        formData.featured_image || null,
        currentAuthor || null
      ]
    );

    res.redirect('/admin/articles?success=Article created successfully');
  } catch (error) {
    console.error('Error creating admin article:', error);
    res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;
