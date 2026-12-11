const express = require('express');
const router = express.Router();
const activityTypes = require('../mock-data/activity-types.json');

router.get('/', (req, res) => {
  res.json(activityTypes);
});

router.get('/:id', (req, res) => {
  const activityType = activityTypes.find(u => u.id == req.params.id);
  if (activityType) res.json(activityType);
  else res.status(404).json({ error: 'Activity type not found' });
});

module.exports = router;