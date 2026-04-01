const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Report = require('../models/Report');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/reports — get all active reports
router.get('/', async (req, res) => {
  if (!isDbConnected()) {
    return res.json({ reports: [], total: 0, demo: true });
  }
  try {
    const now = new Date();
    const { lat, lng, radius = 50 } = req.query;
    const query = { expiresAt: { $gt: now } };

    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    // Filter by radius if provided
    let filtered = reports;
    if (lat && lng) {
      const R = 6371;
      filtered = reports.filter((r) => {
        const dLat = ((r.location.lat - parseFloat(lat)) * Math.PI) / 180;
        const dLng = ((r.location.lng - parseFloat(lng)) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((parseFloat(lat) * Math.PI) / 180) *
            Math.cos((r.location.lat * Math.PI) / 180) *
            Math.sin(dLng / 2) ** 2;
        const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return dist <= parseFloat(radius);
      });
    }

    res.json({ reports: filtered, total: filtered.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reports — create a new report
router.post('/', async (req, res) => {
  const { type, severity, lat, lng, address, description } = req.body;

  if (!type || lat === undefined || lng === undefined) {
    return res.status(400).json({ error: 'type, lat, and lng are required' });
  }

  // If DB not connected, return a mock report so the UI still works
  if (!isDbConnected()) {
    const mockReport = {
      _id: `demo_${Date.now()}`,
      type,
      severity: severity || 'medium',
      location: { lat: parseFloat(lat), lng: parseFloat(lng), address: address || '' },
      description: description || '',
      reporterName: 'You (demo)',
      upvotes: 0,
      createdAt: new Date().toISOString(),
      demo: true,
    };
    const io = req.app.get('io');
    if (io) io.emit('report-update', { action: 'new', report: mockReport });
    return res.status(201).json({ report: mockReport });
  }

  try {
    // Check auth optionally
    let reportedBy = null;
    let reporterName = 'Anonymous';
    const authHeader = req.headers.authorization;
    if (authHeader) {
      try {
        const jwt = require('jsonwebtoken');
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cognimap_secret');
        const user = await User.findById(decoded.id);
        if (user) {
          reportedBy = user._id;
          reporterName = user.name;
          // Award points and conditional badges
          const updateOp = { $inc: { points: 10, reportsCount: 1 } };
          const newCount = user.reportsCount + 1;
          const badgesToAdd = [];
          if (newCount >= 5 && !user.badges.includes('Road Watcher')) badgesToAdd.push('Road Watcher');
          if (newCount >= 25 && !user.badges.includes('Community Hero')) badgesToAdd.push('Community Hero');
          if (badgesToAdd.length) updateOp.$addToSet = { badges: { $each: badgesToAdd } };
          await User.findByIdAndUpdate(user._id, updateOp);
        }
      } catch {}
    }

    const report = await Report.create({
      type,
      severity: severity || 'medium',
      location: { lat: parseFloat(lat), lng: parseFloat(lng), address: address || '' },
      description: description || '',
      reportedBy,
      reporterName,
    });

    // Broadcast via socket
    const io = req.app.get('io');
    if (io) io.emit('report-update', { action: 'new', report });

    res.status(201).json({ report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reports/:id/upvote
router.post('/:id/upvote', async (req, res) => {
  if (!isDbConnected()) {
    return res.json({ report: { _id: req.params.id, upvotes: 1 } });
  }
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvotes: 1 } },
      { new: true }
    );
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/reports/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.json({ message: 'Report deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
