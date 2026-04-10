const express = require('express');
const router = express.Router();
const db = require('../../models/database');
const path = require('path');
const fs = require('fs/promises');
const { authenticateApi } = require('../../models/auth');

// GET /api/media - Return all media items as JSON with filtering + pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const perPage = parseInt(req.query.per_page, 10) || 10;
    const order = (req.query.order || 'DESC').toUpperCase();
    const fileType = req.query.file_type ? req.query.file_type.trim() : '';
    const dateFrom = req.query.date_from ? req.query.date_from.trim() : '';
    const dateTo = req.query.date_to ? req.query.date_to.trim() : '';

    if (page < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid page number',
        message: 'page must be >= 1'
      });
    }

    if (perPage < 1 || perPage > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid per_page',
        message: 'per_page must be between 1 and 100'
      });
    }

    if (!['ASC', 'DESC'].includes(order)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid order value',
        message: 'order must be ASC or DESC'
      });
    }

    const whereClauses = [];
    const queryParams = [];

    if (fileType) {
      whereClauses.push('mimetype = ?');
      queryParams.push(fileType);
    }

    if (dateFrom) {
      if (Number.isNaN(Date.parse(dateFrom))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date_from',
          message: 'date_from must be a valid date string (YYYY-MM-DD)'
        });
      }
      whereClauses.push('uploaded_at >= ?');
      queryParams.push(dateFrom);
    }

    if (dateTo) {
      if (Number.isNaN(Date.parse(dateTo))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date_to',
          message: 'date_to must be a valid date string (YYYY-MM-DD)'
        });
      }
      whereClauses.push('uploaded_at <= ?');
      queryParams.push(dateTo);
    }

    const whereSql = whereClauses.length ? ` WHERE ${whereClauses.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM media${whereSql}`;
    const [countRows] = await db.pool.execute(countSql, queryParams);
    const totalItems = countRows[0].total || 0;
    const totalPages = Math.ceil(totalItems / perPage) || 1;

    const offset = (page - 1) * perPage;
    const sql = `SELECT id, filename, original_name, mimetype, size, uploaded_by, uploaded_at FROM media${whereSql} ORDER BY uploaded_at ${order} LIMIT ${perPage} OFFSET ${offset}`;
    const [rows] = await db.pool.execute(sql, queryParams);

    const data = rows.map(media => ({
      ...media,
      url: `/uploads/${media.filename}`
    }));

    res.json({
      success: true,
      data,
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
        has_prev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve media items',
      message: error.message
    });
  }
});

// DELETE /api/media/:id - Delete a specific media item by ID
router.delete('/:id', authenticateApi, async (req, res) => {
  const mediaId = parseInt(req.params.id, 10);

  if (Number.isNaN(mediaId) || mediaId < 1) {
    return res.status(400).json({
      success: false,
      error: 'Invalid media ID',
      message: 'id must be a positive integer'
    });
  }

  try {
    const [mediaRows] = await db.pool.execute('SELECT filename FROM media WHERE id = ?', [mediaId]);

    if (mediaRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Media not found',
        message: 'No media item exists with the given id'
      });
    }

    const { filename } = mediaRows[0];
    const filePath = path.join(__dirname, '../../public/uploads', filename);

    // Delete the stored file first when present, then remove the database record.
    try {
      await fs.unlink(filePath);
    } catch (fileError) {
      if (fileError.code !== 'ENOENT') {
        throw fileError;
      }
    }

    await db.pool.execute('DELETE FROM media WHERE id = ?', [mediaId]);

    return res.json({
      success: true,
      message: 'Media item deleted successfully',
      data: { id: mediaId }
    });
  } catch (error) {
    console.error('Error deleting media:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete media item',
      message: error.message
    });
  }
});

module.exports = router;
