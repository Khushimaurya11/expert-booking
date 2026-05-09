const express = require('express');
const router = express.Router();
const Expert = require('../models/Expert');

// GET /experts?page=1&limit=9&category=&search=
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 9, category = '', search = '' } = req.query;
    const filter = {};

    if (category) filter.category = { $regex: category, $options: 'i' };
    if (search) filter.name = { $regex: search, $options: 'i' };

    const total = await Expert.countDocuments(filter);
    const experts = await Expert.find(filter)
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .select('-availableSlots'); // Don't send slots in listing for performance

    res.json({
      experts,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /experts/:id
router.get('/:id', async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) return res.status(404).json({ message: 'Expert not found' });
    res.json(expert);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;