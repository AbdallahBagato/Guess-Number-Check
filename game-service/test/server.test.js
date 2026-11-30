const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../server');

describe('game-service', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });

  test('POST /rooms/:id/guess rejects missing body', async () => {
    const res = await request(app).post('/rooms/anyid/guess').send({});
    assert.equal(res.status, 400);
  });
});
