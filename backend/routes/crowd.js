const express = require('express');
const router = express.Router();
const { exhibits, getCrowdLevel } = require('../database');

router.get('/heatmap', (req, res) => {
    const heatmap = exhibits.map(ex => ({
        ...ex,
        crowd: getCrowdLevel(ex.current_occupancy, ex.max_capacity),
        occupancyPercent: Math.round((ex.current_occupancy / ex.max_capacity) * 100)
    }));

    const suggestions = [...heatmap]
        .filter(e => e.is_open)
        .sort((a, b) => a.occupancyPercent - b.occupancyPercent)
        .slice(0, 3)
        .map(e => ({
            id: e.id,
            name: e.name,
            message: `${e.name} is ${e.crowd.label} (${e.current_occupancy}/${e.max_capacity})`,
            color: e.crowd.color
        }));

    res.json({ exhibits: heatmap, suggestions, updatedAt: new Date().toISOString() });
});

router.get('/predict/:exhibitId', (req, res) => {
    const exhibit = exhibits.find(e => e.id === parseInt(req.params.exhibitId));
    if (!exhibit) return res.status(404).json({ error: 'Exhibit not found' });
    const crowd = getCrowdLevel(exhibit.current_occupancy, exhibit.max_capacity);
    const hour = new Date().getHours();
    const predictions = [];
    for (let h = Math.max(hour, 10); h <= 18; h++) {
        let factor = h >= 11 && h <= 14 ? 1.4 : h >= 15 && h <= 17 ? 1.2 : 1;
        const predicted = Math.min(exhibit.max_capacity, Math.round(exhibit.current_occupancy * factor * (0.9 + Math.random() * 0.2)));
        predictions.push({ hour: `${h}:00`, predicted, crowdLevel: getCrowdLevel(predicted, exhibit.max_capacity).level });
    }
    res.json({ exhibit, crowd, predictions });
});

module.exports = router;
