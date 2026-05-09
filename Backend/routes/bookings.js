const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Expert = require('../models/Expert');

// POST /bookings  — create a booking (with double-booking prevention)
router.post('/', async (req, res) => {
  const { expertId, name, email, phone, date, timeSlot, notes } = req.body;

  // Basic validation
  if (!expertId || !name || !email || !phone || !date || !timeSlot) {
    return res.status(400).json({ message: 'All fields except notes are required.' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Invalid email address.' });
  }

  try {
    // 1. Find the expert and lock the slot atomically to prevent race conditions
    const expert = await Expert.findOneAndUpdate(
      {
        _id: expertId,
        availableSlots: {
          $elemMatch: { date, time: timeSlot, isBooked: false },
        },
      },
      {
        $set: { 'availableSlots.$[slot].isBooked': true },
      },
      {
        arrayFilters: [{ 'slot.date': date, 'slot.time': timeSlot, 'slot.isBooked': false }],
        new: true,
      }
    );

    if (!expert) {
      return res.status(409).json({ message: 'This slot is already booked or unavailable.' });
    }

    // 2. Create the booking record
    const booking = await Booking.create({
      expertId,
      name,
      email,
      phone,
      date,
      timeSlot,
      notes,
    });

    // 3. Emit real-time update to all connected clients
    const io = req.app.get('io');
    io.emit('slotBooked', { expertId, date, timeSlot });

    res.status(201).json({ message: 'Booking successful!', booking });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /bookings?email=user@example.com
router.get('/', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ message: 'Email query param is required.' });

  try {
    const bookings = await Booking.find({ email }).populate('expertId', 'name category');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH /bookings/:id/status
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    res.json({ message: 'Status updated.', booking });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;