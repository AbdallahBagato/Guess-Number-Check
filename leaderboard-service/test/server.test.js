const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../server');

describe('leaderboard-service', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });

  test('POST /scores rejects missing fields', async () => {
    const res = await request(app).post('/scores').send({ player: 'alice' });
    assert.equal(res.status, 400);
  });
});
