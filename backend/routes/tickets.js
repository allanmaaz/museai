const express = require('express');
const router = express.Router();
const { tickets, uuidv4 } = require('../database');

const PRICE_PER_TICKET = 12;

router.post('/book', (req, res) => {
    const { userId, userName, quantity, visitDate, visitTime } = req.body;
    if (!quantity || !visitDate || !visitTime) {
        return res.status(400).json({ error: 'quantity, visitDate, visitTime are required' });
    }
    const id = `T-${uuidv4().split('-')[0].toUpperCase()}`;
    const totalPrice = quantity * PRICE_PER_TICKET;
    const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MUSEAI-${id}&color=00D4FF&bgcolor=0A0E1A`;
    const ticket = { id, user_id: userId || null, user_name: userName || 'Guest', quantity, visit_date: visitDate, visit_time: visitTime, status: 'booked', total_price: totalPrice, qr_code: qrCode, created_at: new Date().toISOString() };
    tickets.push(ticket);
    res.status(201).json({ success: true, ticket, message: `🎟️ ${quantity} ticket(s) booked for ${visitDate} at ${visitTime}!` });
});

router.get('/user/:userId', (req, res) => {
    const userTickets = tickets.filter(t => String(t.user_id) === String(req.params.userId));
    res.json(userTickets);
});

// IMPORTANT: /availability/:date must come BEFORE /:id to avoid route conflict
router.get('/availability/:date', (req, res) => {
    const { date } = req.params;
    const slots = ['10:00 AM', '11:30 AM', '1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM'];
    const result = slots.map(slot => {
        const booked = tickets
            .filter(t => t.visit_date === date && t.visit_time === slot && t.status !== 'cancelled')
            .reduce((sum, t) => sum + t.quantity, 0);
        const capacity = 50;
        return { time: slot, capacity, available: Math.max(0, capacity - booked), booked, percentage: Math.round((booked / capacity) * 100) };
    });
    res.json(result);
});

router.get('/', (req, res) => {
    res.json(tickets.slice().reverse().slice(0, 50));
});

router.get('/:id', (req, res) => {
    const ticket = tickets.find(t => t.id === req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
});

module.exports = router;
