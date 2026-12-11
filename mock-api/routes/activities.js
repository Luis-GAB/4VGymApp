const express = require('express');
const router = express.Router();
const activities = require('../mock-data/activities.json');

// GET: Obtener todas las actividades
router.get('/', (req, res) => {
    res.json(activities);
});

// GET: Obtener una actividad por ID
router.get('/:id', (req, res) => {

    const activity = activities.find( u => u.id == req.params.id );
    if (activity) {
        res.json(activity);
    } else {
        res.status(404).json({ error: 'Activity not found' });
    }
});

module.exports = router;