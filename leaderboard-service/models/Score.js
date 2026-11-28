const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema(
  {
    player: { type: String, required: true },
    attempts: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Score', scoreSchema);
