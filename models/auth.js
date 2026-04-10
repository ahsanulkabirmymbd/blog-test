/**
 * API Authentication Middleware
 *
 * This middleware validates API requests using API_ID and API_KEY headers.
 * Only authorized requests with valid credentials can access protected routes.
 */

// In a production environment, these should be stored in environment variables
// or a secure configuration management system
const API_ID = process.env.API_ID;
const API_KEY = process.env.API_KEY;

/**
 * Middleware to authenticate API requests
 * Checks for valid API_ID and API_KEY headers
 */
const authenticateApi = (req, res, next) => {
  const apiId = req.headers['api_id'];
  const apiKey = req.headers['api_key'];

  // Allow API access for users already logged in through session
  if (req.session && req.session.userId) {
    return next();
  }

  // Check if both API ID and KEY are provided
  if (!apiId || !apiKey) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
      message: 'API_ID and API_KEY headers are required for this operation'
    });
  }

  // Validate credentials
  if (apiId !== API_ID || apiKey !== API_KEY) {
    return res.status(403).json({
      success: false,
      error: 'Authentication failed',
      message: 'Invalid API credentials'
    });
  }

  // Authentication successful, proceed to next middleware/route
  next();
};

/**
 * Middleware to authenticate admin users
 * Checks if user is logged in via session
 */
const authenticateAdmin = (req, res, next) => {
  // Check if user is logged in
  if (!req.session || !req.session.userId) {
    // Redirect to login page with return URL
    const returnUrl = encodeURIComponent(req.originalUrl);
    return res.redirect(`/login?returnUrl=${returnUrl}`);
  }

  // User is authenticated, proceed
  next();
};

module.exports = {
  authenticateApi,
  authenticateAdmin,
  API_ID,
  API_KEY
};