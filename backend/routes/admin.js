const express = require('express');
const router = express.Router();
const { exhibits, tickets, checkIns, getCrowdLevel } = require('../database');

router.get('/kpis', (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const todayTickets = tickets.filter(t => t.visit_date === today && t.status !== 'cancelled');
    const visitorsToday = exhibits.filter(e => e.is_open).reduce((s, e) => s + e.current_occupancy, 0);
    const totalCap = exhibits.filter(e => e.is_open).reduce((s, e) => s + e.max_capacity, 0);
    const crowdedExhibits = exhibits.filter(e => e.is_open && (e.current_occupancy / e.max_capacity) >= 0.7);

    res.json({
        visitorsToday,
        ticketsSoldToday: todayTickets.length,
        quantitySoldToday: todayTickets.reduce((s, t) => s + t.quantity, 0),
        revenueToday: todayTickets.reduce((s, t) => s + t.total_price, 0),
        totalTicketsSold: tickets.filter(t => t.status !== 'cancelled').reduce((s, t) => s + t.quantity, 0),
        avgSatisfaction: 4.7,
        occupancyRate: Math.round((visitorsToday / totalCap) * 100),
        crowdedExhibitsCount: crowdedExhibits.length,
        crowdedExhibits: crowdedExhibits.map(e => e.name),
        peakHour: '2:00 PM – 3:00 PM',
        date: today,
        timestamp: new Date().toISOString()
    });
});

router.get('/hourly-traffic', (req, res) => {
    const patterns = { 10: 45, 11: 85, 12: 120, 13: 140, 14: 195, 15: 180, 16: 155, 17: 110, 18: 75, 19: 40 };
    const currentHour = new Date().getHours();
    const data = Object.entries(patterns).map(([h, base]) => {
        const hour = parseInt(h);
        return {
            hour: `${h}:00`,
            label: hour < 12 ? `${h}am` : hour === 12 ? '12pm' : `${hour - 12}pm`,
            actual: hour <= currentHour ? Math.round(base * (0.85 + Math.random() * 0.3)) : null,
            predicted: Math.round(base * (0.9 + Math.random() * 0.2)),
            isPeak: hour >= 13 && hour <= 15
        };
    });
    res.json(data);
});

router.get('/exhibits', (req, res) => {
    const enhanced = exhibits.map(e => ({
        ...e,
        occupancyPercent: Math.round((e.current_occupancy / e.max_capacity) * 100),
        crowdLevel: getCrowdLevel(e.current_occupancy, e.max_capacity).level,
        crowdColor: getCrowdLevel(e.current_occupancy, e.max_capacity).color
    }));
    res.json(enhanced);
});

router.put('/exhibits/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const ex = exhibits.find(e => e.id === id);
    if (!ex) return res.status(404).json({ error: 'Exhibit not found' });
    const { max_capacity, is_open, name, description } = req.body;
    if (max_capacity !== undefined) ex.max_capacity = max_capacity;
    if (is_open !== undefined) ex.is_open = is_open;
    if (name !== undefined) ex.name = name;
    if (description !== undefined) ex.description = description;
    res.json({ success: true, exhibit: ex });
});

router.post('/exhibits', (req, res) => {
    const { name, category, description = '', max_capacity = 20, floor = 'Ground' } = req.body;
    if (!name || !category) return res.status(400).json({ error: 'Name and category required' });
    const newEx = { id: exhibits.length + 1, name, category, description, max_capacity, current_occupancy: 0, duration_minutes: 25, floor, is_open: true };
    exhibits.push(newEx);
    res.status(201).json({ success: true, exhibit: newEx });
});

router.get('/booking-trends', (req, res) => {
    const grouped = {};
    tickets.filter(t => t.status !== 'cancelled').forEach(t => {
        if (!grouped[t.visit_date]) grouped[t.visit_date] = { visit_date: t.visit_date, bookings: 0, visitors: 0, revenue: 0 };
        grouped[t.visit_date].bookings++;
        grouped[t.visit_date].visitors += t.quantity;
        grouped[t.visit_date].revenue += t.total_price;
    });
    res.json(Object.values(grouped).sort((a, b) => a.visit_date.localeCompare(b.visit_date)));
});

module.exports = router;
