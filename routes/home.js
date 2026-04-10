const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('pages/home', { 
    title: 'Home',
    messages: req.query
  });
});

module.exports = router;