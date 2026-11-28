const express = require('express');
const mongoose = require('mongoose');
const pinoHttp = require('pino-http');
const logger = require('./logger');
const scoresRouter = require('./routes/scores');

const app = express();
app.use(express.json());
app.use(pinoHttp({ logger }));

const PORT = process.env.PORT || 4002;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/leaderboarddb';

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/ready', (req, res) => {
  const state = mongoose.connection.readyState;
  if (state === 1) return res.json({ status: 'ready' });
  return res.status(503).json({ status: 'not-ready', dbState: state });
});

app.use('/scores', scoresRouter);

async function start() {
  await mongoose.connect(MONGO_URL);
  logger.info({ mongo: MONGO_URL }, 'connected to mongo');
  app.listen(PORT, () => logger.info({ port: PORT }, 'leaderboard-service listening'));
}

if (require.main === module) {
  start().catch((err) => {
    logger.error({ err: err.message }, 'startup failed');
    process.exit(1);
  });
}

module.exports = app;
