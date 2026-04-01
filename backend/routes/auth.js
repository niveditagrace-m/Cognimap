const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const isDbConnected = () => mongoose.connection.readyState === 1;

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'cognimap_secret', { expiresIn: '7d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database unavailable. Start MongoDB to enable accounts.' });
  }
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'All fields are required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, points: user.points, badges: user.badges, reportsCount: user.reportsCount, preferredRoute: user.preferredRoute },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Database unavailable. Start MongoDB to enable accounts.' });
  }
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, points: user.points, badges: user.badges, reportsCount: user.reportsCount, preferredRoute: user.preferredRoute },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', require('../middleware/auth'), async (req, res) => {
  const u = req.user;
  res.json({
    user: {
      id: u._id,
      name: u.name,
      email: u.email,
      points: u.points,
      badges: u.badges,
      reportsCount: u.reportsCount,
      preferredRoute: u.preferredRoute,
    },
  });
});

// PATCH /api/auth/preferences
router.patch('/preferences', require('../middleware/auth'), async (req, res) => {
  try {
    const { preferredRoute } = req.body;
    const u = await User.findByIdAndUpdate(
      req.user._id,
      { preferredRoute },
      { new: true }
    ).select('-password');
    res.json({
      user: {
        id: u._id,
        name: u.name,
        email: u.email,
        points: u.points,
        badges: u.badges,
        reportsCount: u.reportsCount,
        preferredRoute: u.preferredRoute,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const isDbConnected = mongoose.connection.readyState === 1;
    if (!isDbConnected) {
      // Return demo leaderboard
      return res.json({
        leaderboard: [
          { name: 'Arjun S.', points: 870, reportsCount: 42, badges: ['Road Watcher', 'Community Hero'], rank: 1 },
          { name: 'Priya M.', points: 640, reportsCount: 31, badges: ['Road Watcher'], rank: 2 },
          { name: 'Rohan K.', points: 520, reportsCount: 24, badges: ['Road Watcher'], rank: 3 },
          { name: 'Meena R.', points: 390, reportsCount: 18, badges: [], rank: 4 },
          { name: 'Vikram P.', points: 250, reportsCount: 12, badges: [], rank: 5 },
        ],
        demo: true,
      });
    }
    const users = await User.find({}, 'name points reportsCount badges')
      .sort({ points: -1 })
      .limit(10)
      .lean();
    res.json({
      leaderboard: users.map((u, i) => ({
        name: u.name,
        points: u.points,
        reportsCount: u.reportsCount,
        badges: u.badges || [],
        rank: i + 1,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
