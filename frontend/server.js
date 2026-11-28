const path = require('path');
const express = require('express');
const axios = require('axios');
const pinoHttp = require('pino-http');
const logger = require('./logger');

const app = express();
const PORT = process.env.PORT || 3000;
const GAME_SERVICE_URL = process.env.GAME_SERVICE_URL || 'http://localhost:4001';
const LEADERBOARD_SERVICE_URL = process.env.LEADERBOARD_SERVICE_URL || 'http://localhost:4002';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(pinoHttp({ logger }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/ready', async (req, res) => {
  try {
    await axios.get(`${GAME_SERVICE_URL}/health`, { timeout: 2000 });
    await axios.get(`${LEADERBOARD_SERVICE_URL}/health`, { timeout: 2000 });
    res.json({ status: 'ready' });
  } catch (err) {
    res.status(503).json({ status: 'not-ready', error: err.message });
  }
});

app.get('/', (req, res) => {
  res.render('home', { error: null });
});

app.post('/play', async (req, res) => {
  const player = (req.body.player || '').trim();
  if (!player) return res.render('home', { error: 'Name is required' });
  try {
    const { data } = await axios.post(`${GAME_SERVICE_URL}/rooms`);
    res.redirect(`/rooms/${data.id}?player=${encodeURIComponent(player)}`);
  } catch (err) {
    logger.error({ err: err.message }, 'start failed');
    res.render('home', { error: 'Could not create room' });
  }
});

app.get('/rooms/:id', async (req, res) => {
  const player = req.query.player || 'anon';
  try {
    const { data } = await axios.get(`${GAME_SERVICE_URL}/rooms/${req.params.id}`);
    res.render('room', { room: data, player, feedback: null, roomId: req.params.id });
  } catch (err) {
    res.status(404).send('Room not found');
  }
});

app.post('/rooms/:id/guess', async (req, res) => {
  const player = req.body.player || 'anon';
  const number = parseInt(req.body.number, 10);
  try {
    const { data } = await axios.post(
      `${GAME_SERVICE_URL}/rooms/${req.params.id}/guess`,
      { player, number }
    );
    const { data: room } = await axios.get(`${GAME_SERVICE_URL}/rooms/${req.params.id}`);
    res.render('room', { room, player, feedback: data, roomId: req.params.id });
  } catch (err) {
    logger.error({ err: err.message }, 'guess failed');
    res.redirect(`/rooms/${req.params.id}?player=${encodeURIComponent(player)}`);
  }
});

app.get('/leaderboard', async (req, res) => {
  try {
    const { data } = await axios.get(`${LEADERBOARD_SERVICE_URL}/scores/top`);
    res.render('leaderboard', { scores: data });
  } catch (err) {
    logger.error({ err: err.message }, 'leaderboard failed');
    res.render('leaderboard', { scores: [] });
  }
});

if (require.main === module) {
  app.listen(PORT, () => logger.info({ port: PORT }, 'frontend listening'));
}

module.exports = app;
