const express = require('express');
const router = express.Router();
const db = require('../../models/database');

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const perPage = parseInt(req.query.per_page, 10) || 10;
    const search = req.query.search ? req.query.search.trim() : '';
    const order = (req.query.order || 'DESC').toUpperCase();

    if (page < 1) {
      return res.status(400).render('pages/error', {
        title: 'Invalid Page',
        error: 'Page must be 1 or greater'
      });
    }

    if (perPage < 1 || perPage > 100) {
      return res.status(400).render('pages/error', {
        title: 'Invalid Per Page',
        error: 'per_page must be between 1 and 100'
      });
    }

    if (!['ASC', 'DESC'].includes(order)) {
      return res.status(400).render('pages/error', {
        title: 'Invalid Order',
        error: 'Order must be either ASC or DESC'
      });
    }

    const offset = (page - 1) * perPage;
    let countQuery = 'SELECT COUNT(*) AS total FROM articles';
    let articlesQuery = 'SELECT id, title, content, featured_image, author, created_at, updated_at FROM articles';
    const queryParams = [];
    let whereClause = '';

    if (search) {
      whereClause = ' WHERE (title LIKE ? OR content LIKE ? OR author LIKE ?)';
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    countQuery += whereClause;
    articlesQuery += whereClause + ` ORDER BY created_at ${order} LIMIT ? OFFSET ?`;

    const countParams = [...queryParams];
    queryParams.push(perPage, offset);

    const [countRows] = await db.pool.query(countQuery, countParams);
    const totalArticles = countRows[0].total || 0;
    const totalPages = Math.ceil(totalArticles / perPage) || 1;
    const [articles] = await db.pool.query(articlesQuery, queryParams);

    const baseRoute = req.baseUrl || '/admin/articles';

    res.render('pages/admin/articles', {
      layout: 'layouts/admin',
      title: 'Admin Articles',
      articles,
      search,
      filters: {
        order,
        per_page: perPage
      },
      pagination: {
        current_page: page,
        per_page: perPage,
        total_articles: totalArticles,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_prev: page > 1,
        next_page: page < totalPages ? page + 1 : null,
        prev_page: page > 1 ? page - 1 : null
      },
      buildPageUrl: (pageNum) => {
        const params = new URLSearchParams();
        params.set('page', pageNum.toString());
        if (perPage !== 10) params.set('per_page', perPage.toString());
        if (search) params.set('search', search);
        if (order !== 'DESC') params.set('order', order);
        return `${baseRoute}?${params.toString()}`;
      },
      messages: req.query
    });
  } catch (error) {
    console.error('Error fetching admin articles:', error);
    res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

router.post('/:id/delete', async (req, res) => {
  try {
    const articleId = parseInt(req.params.id, 10);

    if (Number.isNaN(articleId) || articleId < 1) {
      return res.status(400).render('pages/error', {
        title: 'Invalid Article',
        error: 'Article ID must be a positive integer'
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

    await db.pool.query('DELETE FROM articles WHERE id = ?', [articleId]);

    return res.redirect('/admin/articles?success=Article deleted successfully');
  } catch (error) {
    console.error('Error deleting admin article:', error);
    return res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;
