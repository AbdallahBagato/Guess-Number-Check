const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    secret: { type: Number, required: true },
    status: { type: String, enum: ['active', 'finished'], default: 'active' },
    winner: { type: String, default: null },
    attempts: { type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
