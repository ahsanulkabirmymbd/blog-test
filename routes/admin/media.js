const express = require('express');
const router = express.Router();
const db = require('../../models/database');

router.get('/', async (req, res) => {
  try {
    // Get pagination and filter parameters
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 24; // Default 24 for media grid
    const order = (req.query.order || 'DESC').toUpperCase();
    const fileType = req.query.file_type ? req.query.file_type.trim() : '';
    const dateFrom = req.query.date_from ? req.query.date_from.trim() : '';
    const dateTo = req.query.date_to ? req.query.date_to.trim() : '';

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

    // Build WHERE clauses
    const whereClauses = [];
    const queryParams = [];

    if (fileType) {
      whereClauses.push('mimetype = ?');
      queryParams.push(fileType);
    }

    if (dateFrom) {
      if (Number.isNaN(Date.parse(dateFrom))) {
        return res.status(400).render('pages/error', {
          title: 'Invalid Date From',
          error: 'date_from must be a valid date string (YYYY-MM-DD)'
        });
      }
      whereClauses.push('uploaded_at >= ?');
      queryParams.push(dateFrom);
    }

    if (dateTo) {
      if (Number.isNaN(Date.parse(dateTo))) {
        return res.status(400).render('pages/error', {
          title: 'Invalid Date To',
          error: 'date_to must be a valid date string (YYYY-MM-DD)'
        });
      }
      whereClauses.push('uploaded_at <= ?');
      queryParams.push(dateTo);
    }

    const whereSql = whereClauses.length ? ` WHERE ${whereClauses.join(' AND ')}` : '';

    // Get total count
    const countSql = `SELECT COUNT(*) AS total FROM media${whereSql}`;
    const [countRows] = await db.pool.execute(countSql, queryParams);
    const totalItems = countRows[0].total || 0;
    const totalPages = Math.ceil(totalItems / perPage) || 1;

    // Get paginated media
    const offset = (page - 1) * perPage;
    const sql = `SELECT id, filename, original_name, mimetype, size, uploaded_by, uploaded_at FROM media${whereSql} ORDER BY uploaded_at ${order} LIMIT ${perPage} OFFSET ${offset}`;
    const [rows] = await db.pool.execute(sql, queryParams);

    const media = rows.map(item => ({
      ...item,
      url: `/uploads/${item.filename}`
    }));

    // Render media page with data
    // Determine the base route path for pagination and forms
    const baseRoute = req.baseUrl || '/admin/media';
    
    res.render('pages/admin/media', {
      layout: 'layouts/admin',
      title: 'Media Gallery',
      baseRoute: baseRoute,
      media: media,
      filters: {
        page,
        per_page: perPage,
        order,
        file_type: fileType || null,
        date_from: dateFrom || null,
        date_to: dateTo || null
      },
      pagination: {
        current_page: page,
        per_page: perPage,
        total_items: totalItems,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_prev: page > 1,
        next_page: page < totalPages ? page + 1 : null,
        prev_page: page > 1 ? page - 1 : null
      },
      buildPageUrl: (pageNum) => {
        const params = new URLSearchParams();
        params.set('page', pageNum.toString());
        if (perPage !== 12) params.set('per_page', perPage.toString());
        if (order !== 'DESC') params.set('order', order);
        if (fileType) params.set('file_type', fileType);
        if (dateFrom) params.set('date_from', dateFrom);
        if (dateTo) params.set('date_to', dateTo);
        return `${baseRoute}?${params.toString()}`;
      },
      messages: req.query
    });
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).render('pages/error', {
      title: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;
