const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const db = require('../../models/database');
const { authenticateApi } = require('../../models/auth');

const PASSWORD_SALT_ROUNDS = 10;

function formatUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    created_at: user.created_at
  };
}

router.get('/', authenticateApi, async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const perPage = parseInt(req.query.per_page, 10) || 10;
    const search = req.query.search ? req.query.search.trim() : '';

    if (page < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid page number',
        message: 'page must be 1 or greater'
      });
    }

    if (perPage < 1 || perPage > 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid per_page',
        message: 'per_page must be between 1 and 100'
      });
    }

    let whereClause = '';
    const queryParams = [];

    if (search) {
      whereClause = ' WHERE username LIKE ? OR email LIKE ?';
      const searchPattern = `%${search}%`;
      queryParams.push(searchPattern, searchPattern);
    }

    const offset = (page - 1) * perPage;
    const countParams = [...queryParams];
    const listParams = [...queryParams, perPage, offset];

    const [countRows] = await db.pool.query(
      `SELECT COUNT(*) AS total FROM users${whereClause}`,
      countParams
    );

    const [users] = await db.pool.query(
      `SELECT id, username, email, created_at FROM users${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      listParams
    );

    const totalUsers = countRows[0].total || 0;
    const totalPages = Math.ceil(totalUsers / perPage) || 1;

    return res.json({
      success: true,
      data: users.map(formatUser),
      filters: {
        search: search || null
      },
      pagination: {
        current_page: page,
        per_page: perPage,
        total_users: totalUsers,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_prev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch users',
      message: error.message
    });
  }
});

router.get('/:id', authenticateApi, async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    if (Number.isNaN(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID',
        message: 'User ID must be a positive integer'
      });
    }

    const [users] = await db.pool.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: `No user found with ID: ${userId}`
      });
    }

    return res.json({
      success: true,
      data: formatUser(users[0])
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch user',
      message: error.message
    });
  }
});

router.post('/', authenticateApi, async (req, res) => {
  try {
    const username = req.body.username ? req.body.username.trim() : '';
    const email = req.body.email ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'username, email, and password are required'
      });
    }

    const [existingUsers] = await db.pool.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'User already exists',
        message: 'A user with that username or email already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);

    const [result] = await db.pool.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );

    const [createdUsers] = await db.pool.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: formatUser(createdUsers[0])
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create user',
      message: error.message
    });
  }
});

router.put('/:id', authenticateApi, async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    if (Number.isNaN(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID',
        message: 'User ID must be a positive integer'
      });
    }

    const username = req.body.username ? req.body.username.trim() : '';
    const email = req.body.email ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!username && !email && !password) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Provide at least one field to update: username, email, or password'
      });
    }

    const [existingUsers] = await db.pool.query(
      'SELECT id, username, email FROM users WHERE id = ?',
      [userId]
    );

    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: `No user found with ID: ${userId}`
      });
    }

    const currentUser = existingUsers[0];
    const nextUsername = username || currentUser.username;
    const nextEmail = email || currentUser.email;

    const [conflicts] = await db.pool.query(
      'SELECT id FROM users WHERE (username = ? OR email = ?) AND id <> ?',
      [nextUsername, nextEmail, userId]
    );

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'User already exists',
        message: 'Another user already uses that username or email'
      });
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
      await db.pool.query(
        'UPDATE users SET username = ?, email = ?, password = ? WHERE id = ?',
        [nextUsername, nextEmail, hashedPassword, userId]
      );
    } else {
      await db.pool.query(
        'UPDATE users SET username = ?, email = ? WHERE id = ?',
        [nextUsername, nextEmail, userId]
      );
    }

    const [updatedUsers] = await db.pool.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [userId]
    );

    return res.json({
      success: true,
      message: 'User updated successfully',
      data: formatUser(updatedUsers[0])
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update user',
      message: error.message
    });
  }
});

router.delete('/:id', authenticateApi, async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    if (Number.isNaN(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID',
        message: 'User ID must be a positive integer'
      });
    }

    const [existingUsers] = await db.pool.query(
      'SELECT id, username, email FROM users WHERE id = ?',
      [userId]
    );

    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: `No user found with ID: ${userId}`
      });
    }

    await db.pool.query('DELETE FROM users WHERE id = ?', [userId]);

    return res.json({
      success: true,
      message: 'User deleted successfully',
      data: {
        id: userId,
        username: existingUsers[0].username,
        email: existingUsers[0].email
      }
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete user',
      message: error.message
    });
  }
});

module.exports = router;
