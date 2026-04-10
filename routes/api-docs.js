const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('pages/api-docs', {
    title: 'API Docs',
    messages: req.query,
    apiBaseUrl: `${req.protocol}://${req.get('host')}`,
    apiCredentials: {
      id: process.env.API_ID || '',
      key: process.env.API_KEY || ''
    }
  });
});

module.exports = router;
