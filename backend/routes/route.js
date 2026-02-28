const express = require('express');
const router = express.Router();
const { exhibits, getCrowdLevel } = require('../database');

router.post('/generate', (req, res) => {
    const { interests = [], timeMinutes = 120 } = req.body;

    const open = exhibits.filter(e => e.is_open);
    const scored = open.map(ex => {
        const interestMatch = interests.length === 0 || interests.some(i =>
            ex.category.toLowerCase().includes(i.toLowerCase()) ||
            i.toLowerCase().includes(ex.category.toLowerCase())
        );
        const crowdScore = 1 - (ex.current_occupancy / ex.max_capacity);
        const score = crowdScore * (interestMatch ? 1.5 : 0.3);
        return { ...ex, score, interestMatch };
    }).sort((a, b) => b.score - a.score);

    const route = [];
    let totalTime = 0;
    for (const ex of scored) {
        const walkTime = route.length > 0 ? 5 : 0;
        if (totalTime + ex.duration_minutes + walkTime <= timeMinutes) {
            const crowd = getCrowdLevel(ex.current_occupancy, ex.max_capacity);
            route.push({ ...ex, walkMinutes: walkTime, occupancyPercent: Math.round((ex.current_occupancy / ex.max_capacity) * 100), crowdLevel: crowd.level, crowdColor: crowd.color, crowdLabel: crowd.label });
            totalTime += ex.duration_minutes + walkTime;
        }
    }

    res.json({ route, totalExhibits: route.length, totalTimeMinutes: totalTime, interests, message: `Found ${route.length} exhibits for your ${timeMinutes}-minute visit` });
});

module.exports = router;
