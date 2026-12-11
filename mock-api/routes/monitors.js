const express = require('express');
const router = express.Router();
const monitors = require('../mock-data/monitors.json');

router.get('/', (req, res) => {
  res.status(200).json(monitors);
});

module.exports = router;