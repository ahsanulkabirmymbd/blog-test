const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  // Destroy session
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).send('Error logging out');
    }

    // Clear session cookie
    res.clearCookie('connect.sid');

    // Redirect to home page or login page
    res.redirect('/');
  });
});

module.exports = router;