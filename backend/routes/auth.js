const express = require('express');
const router = express.Router();
const { users } = require('../database');

router.post('/login', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ error: 'User not found' });
    res.json({ success: true, user, token: `mock-jwt-${user.id}` });
});

module.exports = router;
