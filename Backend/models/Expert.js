const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    experience: { type: Number, required: true }, // years
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    bio: { type: String, default: '' },
    image: { type: String, default: '' },
    availableSlots: [
      {
        date: { type: String, required: true },   // "YYYY-MM-DD"
        time: { type: String, required: true },   // "HH:MM"
        isBooked: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expert', expertSchema);