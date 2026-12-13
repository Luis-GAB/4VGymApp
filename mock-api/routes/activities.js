const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const activitiesPath = path.join(__dirname, '../mock-data/activities.json');
const activityTypesPath = path.join(__dirname, '../mock-data/activity-types.json');
const monitorsPath = path.join(__dirname, '../mock-data/monitors.json');

// Leer archivos JSON
function readJSON(filePath) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

// Guardar actividades
function saveActivities(activities) {
    fs.writeFileSync(
        activitiesPath,
        JSON.stringify(activities, null, 2)
    );
}

// Convertir los IDs en objetos completos
function completeActivity(activity) {
    const activityTypes = readJSON(activityTypesPath);
    const monitors = readJSON(monitorsPath);

    // Obtener el tipo de actividad, sea formato antiguo o nuevo
    const activityType = activity.activity_type ??
        activityTypes.find(type => type.id === activity.activity_type_id);

    // Obtener los monitores, sea formato antiguo o nuevo
    const activityMonitors = activity.monitors ??
        monitors.filter(monitor =>
            (activity.monitors_id ?? []).includes(monitor.id)
        );

    return {
        id: activity.id,
        activity_type: activityType,
        monitors: activityMonitors,
        date_start: activity.date_start,
        date_end: activity.date_end
    };
}

// GET: Obtener todas las actividades
router.get('/', (req, res) => {
    const activities = readJSON(activitiesPath);

    res.json(activities.map(completeActivity));
});

// GET: Obtener una actividad por ID
router.get('/:id', (req, res) => {
    const activities = readJSON(activitiesPath);

    const activity = activities.find(
        activity => activity.id == req.params.id
    );

    if (activity) {
        res.json(completeActivity(activity));
    } else {
        res.status(404).json({ error: 'Activity not found' });
    }
});

// POST: Crear una nueva actividad
router.post('/', (req, res) => {
    try {
        const activities = readJSON(activitiesPath);

        const newActivity = {
            id: activities.length > 0
                ? Math.max(...activities.map(activity => activity.id)) + 1
                : 1,
            activity_type_id: req.body.activity_type_id,
            monitors_id: req.body.monitors_id,
            date_start: req.body.date_start,
            date_end: req.body.date_end
        };

        activities.push(newActivity);
        saveActivities(activities);

        res.status(201).json(completeActivity(newActivity));

    } catch (error) {
        console.error('Error al guardar actividad:', error);

        res.status(500).json({
            error: error.message
        });
    }
});

module.exports = router;
