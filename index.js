require('dotenv').config();
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const db = require('./models/database');
const { authenticateAdmin } = require('./models/auth');
const app = express();
const appName = process.env.APP_NAME || 'Express App';
const port = process.env.PORT || 3030;

app.locals.tinyMceApiKey = process.env.TINYMCE_API_KEY || '';
app.locals.tinyMceEnabled = Boolean(process.env.TINYMCE_API_KEY);
app.locals.appName = appName;

// Middleware
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use((req, res, next) => {
  res.locals.isLoggedIn = Boolean(req.session && req.session.userId);
  next();
});

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Layout setup
app.use(expressLayouts);
app.set('layout', 'layouts/main');

// Routes

app.use('/', require('./routes/home'));
app.use('/api-docs', require('./routes/api-docs'));
app.use('/articles', require('./routes/articles'));
app.use('/article', require('./routes/article'));
app.use('/login', require('./routes/login'));
app.use('/logout', require('./routes/logout'));

app.use('/admin', authenticateAdmin, require('./routes/admin'));
app.use('/admin/dashboard', authenticateAdmin, require('./routes/admin/dashboard'));
app.use('/admin/articles', authenticateAdmin, require('./routes/admin/articles'));
app.use('/admin/article-add', authenticateAdmin, require('./routes/admin/article-add'));
app.use('/admin/article-edit', authenticateAdmin, require('./routes/admin/article-edit'));
app.use('/admin/media', authenticateAdmin, require('./routes/admin/media'));
app.use('/admin/media-upload', authenticateAdmin, require('./routes/admin/media-upload'));

app.use('/api/articles', require('./routes/api/articles'));
app.use('/api/article', require('./routes/api/article'));
app.use('/api/users', require('./routes/api/users'));
app.use('/api/media', require('./routes/api/media'));
app.use('/api/media-upload', require('./routes/api/media-upload'));

// 404 handler
app.use((req, res) => {
  res.status(404).render('pages/404', { 
    title: 'Page Not Found',
    url: req.url 
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('pages/error', { 
    title: 'Server Error',
    error: err.message 
  });
});

// Start server
app.listen(port, async () => {
  console.log(`${appName} listening at http://localhost:${port}`);

  // Test database connection
  await db.testConnection();
});

module.exports = app;
