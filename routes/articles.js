const express = require('express');
const router = express.Router();
const db = require('../models/database');

router.get('/', async (req, res) => {
  try {
    // Get pagination parameters
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 10;
    const search = req.query.search ? req.query.search.trim() : '';
    const order = req.query.order ? req.query.order.toUpperCase() : 'DESC';

    // Validate parameters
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

    // Calculate offset
    const offset = (page - 1) * perPage;

    let countQuery = 'SELECT COUNT(*) as total FROM articles';
    let articlesQuery = 'SELECT id, title, content, featured_image, author, created_at, updated_at FROM articles';
    let queryParams = [];
    let whereClause = '';

    // Add search condition if search term provided
    if (search) {
      whereClause = ' WHERE (title LIKE ? OR content LIKE ?)';
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm);
    }

    // Complete queries
    countQuery += whereClause;
    articlesQuery += whereClause + ` ORDER BY created_at ${order} LIMIT ? OFFSET ?`;
    queryParams.push(perPage, offset);

    // Get total count of articles (with search filter)
    const [countResult] = await db.pool.query(countQuery, queryParams.slice(0, -2));
    const totalArticles = countResult[0].total;
    const totalPages = Math.ceil(totalArticles / perPage);

    // Query paginated articles from database
    const [articles] = await db.pool.query(articlesQuery, queryParams);

    // Render articles page with data
    res.render('pages/articles', {
      title: search ? `Articles - "${search}"` : 'Articles',
      articles: articles,
      search: search,
      sort: {
        order: order,
        field: 'created_at'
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
      messages: req.query
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;