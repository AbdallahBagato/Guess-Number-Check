const express = require('express');
const Score = require('../models/Score');
const logger = require('../logger');

const router = express.Router();

router.post('/', async (req, res) => {
  const { player, attempts } = req.body;
  if (!player || !Number.isInteger(attempts) || attempts < 1) {
    return res.status(400).json({ error: 'player and positive integer attempts required' });
  }
  const score = await Score.create({ player, attempts });
  logger.info({ player, attempts }, 'score saved');
  res.status(201).json({ id: score._id, player, attempts });
});

router.get('/top', async (req, res) => {
  const top = await Score.find().sort({ attempts: 1, createdAt: 1 }).limit(10);
  res.json(
    top.map((s) => ({
      player: s.player,
      attempts: s.attempts,
      at: s.createdAt,
    }))
  );
});

module.exports = router;
