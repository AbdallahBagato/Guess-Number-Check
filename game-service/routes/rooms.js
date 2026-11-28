const express = require('express');
const axios = require('axios');
const Room = require('../models/Room');
const logger = require('../logger');

const router = express.Router();
const LEADERBOARD_URL = process.env.LEADERBOARD_SERVICE_URL || 'http://localhost:4002';

router.post('/', async (req, res) => {
  const secret = Math.floor(Math.random() * 100) + 1;
  const room = await Room.create({ secret });
  logger.info({ roomId: room._id.toString() }, 'room created');
  res.status(201).json({ id: room._id, status: room.status });
});

router.get('/:id', async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: 'not found' });
  res.json({
    id: room._id,
    status: room.status,
    winner: room.winner,
    attempts: Object.fromEntries(room.attempts),
  });
});

router.post('/:id/guess', async (req, res) => {
  const { player, number } = req.body;
  if (!player || typeof number !== 'number' || number < 1 || number > 100) {
    return res.status(400).json({ error: 'player and number (1-100) required' });
  }

  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ error: 'not found' });
  if (room.status !== 'active') {
    return res.status(409).json({ error: 'room finished', winner: room.winner });
  }

  const current = room.attempts.get(player) || 0;
  room.attempts.set(player, current + 1);
  const attempts = current + 1;

  let result;
  if (number < room.secret) result = 'higher';
  else if (number > room.secret) result = 'lower';
  else result = 'win';

  if (result === 'win') {
    room.status = 'finished';
    room.winner = player;
    try {
      await axios.post(`${LEADERBOARD_URL}/scores`, { player, attempts });
    } catch (err) {
      logger.error({ err: err.message }, 'failed to post score');
    }
  }

  await room.save();
  res.json({ result, attempts });
});

module.exports = router;
