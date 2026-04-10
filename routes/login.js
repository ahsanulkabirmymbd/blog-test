const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../models/database');

function sanitizeReturnUrl(returnUrl) {
  if (typeof returnUrl !== 'string' || returnUrl.trim() === '') {
    return '/admin/dashboard';
  }

  const normalized = returnUrl.trim();

  // Only allow app-internal absolute paths and block protocol-relative URLs.
  if (!normalized.startsWith('/') || normalized.startsWith('//')) {
    return '/admin/dashboard';
  }

  return normalized;
}

router.get('/', (req, res) => {
  // Check if user is already logged in
  if (req.session && req.session.userId) {
    return res.redirect('/admin/dashboard');
  }

  // Get return URL from query parameter
  const returnUrl = sanitizeReturnUrl(req.query.returnUrl);

  res.render('pages/login', {
    layout: 'layouts/blank', 
    title: 'Login',
    returnUrl: returnUrl,
    error: null
  });
});

router.post('/', async (req, res) => {
  try {
    const { username, password } = req.body;
    const returnUrl = sanitizeReturnUrl(req.body.returnUrl);

    // Validate input
    if (!username || !password) {
      return res.render('pages/login', {
        layout: 'layouts/blank', 
        title: 'Login',
        returnUrl: returnUrl,
        error: 'Username and password are required'
      });
    }

    // Find user in database
    const [users] = await db.pool.query(
      'SELECT id, username, email, password FROM users WHERE username = ? OR email = ?',
      [username, username]
    );

    if (users.length === 0) {
      return res.render('pages/login', {
        layout: 'layouts/blank', 
        title: 'Login',
        returnUrl: returnUrl,
        error: 'Invalid username or password'
      });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.render('pages/login', {
        layout: 'layouts/blank', 
        title: 'Login',
        returnUrl: returnUrl,
        error: 'Invalid username or password'
      });
    }

    // Create session
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.email = user.email;

    // Redirect to return URL or admin dashboard
    res.redirect(returnUrl);

  } catch (error) {
    console.error('Login error:', error);
    res.render('pages/login', {
      layout: 'layouts/blank',
      title: 'Login',
      returnUrl: sanitizeReturnUrl(req.body.returnUrl),
      error: 'An error occurred during login. Please try again.'
    });
  }
});

module.exports = router;
