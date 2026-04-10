const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  // User information is available in req.session
  const user = {
    id: req.session.userId,
    username: req.session.username,
    email: req.session.email
  };

  res.render('pages/admin/media-upload', {
    layout: 'layouts/admin',
    title: 'Media Upload',
    user: user
  });
});

module.exports = router;
