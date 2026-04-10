/**
 * ARTICLES API DOCUMENTATION
 * ==========================
 *
 * Endpoint: GET /api/articles
 *
 * This API endpoint provides paginated access to blog articles with search and sorting capabilities.
 *
 * QUERY PARAMETERS:
 * ================
 *
 * page (optional)
 *   - Type: integer
 *   - Default: 1
 *   - Description: Page number for pagination (must be >= 1)
 *   - Example: ?page=2
 *
 * per_page (optional)
 *   - Type: integer
 *   - Default: 10
 *   - Range: 1-100
 *   - Description: Number of articles per page
 *   - Example: ?per_page=5
 *
 * search (optional)
 *   - Type: string
 *   - Description: Keyword search in article title and content
 *   - Case-insensitive search using SQL LIKE
 *   - Example: ?search=node
 *
 * order (optional)
 *   - Type: string
 *   - Values: 'ASC' or 'DESC'
 *   - Default: 'DESC'
 *   - Description: Sort order by creation date
 *   - ASC = oldest articles first
 *   - DESC = newest articles first
 *   - Example: ?order=ASC
 *
 * USAGE EXAMPLES:
 * ===============
 *
 * 1. Get default (10 articles, page 1, newest first):
 *    GET /api/articles
 *
 * 2. Custom pagination:
 *    GET /api/articles?page=2&per_page=5
 *
 * 3. Search articles:
 *    GET /api/articles?search=javascript
 *
 * 4. Search with pagination:
 *    GET /api/articles?search=node&page=1&per_page=3
 *
 * 5. Sort by oldest first:
 *    GET /api/articles?order=ASC
 *
 * 6. Combined parameters:
 *    GET /api/articles?page=2&per_page=5&search=express&order=ASC
 *
 * RESPONSE FORMAT:
 * ================
 *
 * Success Response (200):
 * {
 *   "success": true,
 *   "data": [
 *     {
 *       "id": 1,
 *       "title": "Article Title",
 *       "content": "Article content...",
 *       "author": "Author Name",
 *       "created_at": "2026-04-01T10:00:00.000Z",
 *       "updated_at": "2026-04-01T10:00:00.000Z"
 *     }
 *   ],
 *   "search": {
 *     "term": "search_keyword"  // Only present if search parameter used
 *   },
 *   "sort": {
 *     "order": "DESC",
 *     "field": "created_at"
 *   },
 *   "pagination": {
 *     "current_page": 1,
 *     "per_page": 10,
 *     "total_articles": 52,
 *     "total_pages": 6,
 *     "has_next": true,
 *     "has_prev": false
 *   }
 * }
 *
 * ERROR RESPONSES:
 * ================
 *
 * Invalid page number (400):
 * {
 *   "success": false,
 *   "error": "Invalid page number",
 *   "message": "Page must be 1 or greater"
 * }
 *
 * Invalid per_page value (400):
 * {
 *   "success": false,
 *   "error": "Invalid per_page value",
 *   "message": "per_page must be between 1 and 100"
 * }
 *
 * Invalid order value (400):
 * {
 *   "success": false,
 *   "error": "Invalid order value",
 *   "message": "Order must be either ASC or DESC"
 * }
 *
 * Database error (500):
 * {
 *   "success": false,
 *   "error": "Failed to fetch articles",
 *   "message": "Database connection error details"
 * }
 *
 * NOTES:
 * ======
 * - All parameters are optional
 * - Search is performed on both title and content fields
 * - Search results are also paginated
 * - Sorting is always by created_at date
 * - SQL injection is prevented using parameterized queries
 * - Response includes pagination metadata for easy navigation
 * - Default behavior: 10 articles per page, newest first, no search
 */

const express = require('express');
const router = express.Router();
const db = require('../../models/database');
const { authenticateApi } = require('../../models/auth');

router.get('/', async (req, res) => {
  try {
    // Get pagination parameters
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 10;
    const search = req.query.search ? req.query.search.trim() : '';
    const order = req.query.order ? req.query.order.toUpperCase() : 'DESC';

    // Validate parameters
    if (page < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid page number',
        message: 'Page must be 1 or greater'
      });
    }

    if (perPage < 1 || perPage > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid per_page value',
        message: 'per_page must be between 1 and 100'
      });
    }

    if (!['ASC', 'DESC'].includes(order)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid order value',
        message: 'Order must be either ASC or DESC'
      });
    }

    // Calculate offset
    const offset = (page - 1) * perPage;

    let countQuery = 'SELECT COUNT(*) as total FROM articles';
    let articlesQuery = 'SELECT id, title, content, author, created_at, updated_at FROM articles';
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

    // Return articles with pagination and search info
    res.json({
      success: true,
      data: articles,
      search: search ? { term: search } : null,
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
        has_prev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch articles',
      message: error.message
    });
  }
});

router.delete('/:id', authenticateApi, async (req, res) => {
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

    // Check if article exists before deleting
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

    // Delete the article from database
    await db.pool.query('DELETE FROM articles WHERE id = ?', [articleId]);

    // Return success response
    res.json({
      success: true,
      message: `Article with ID ${articleId} deleted successfully`
    });
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete article',
      message: error.message
    });
  }
});

module.exports = router;