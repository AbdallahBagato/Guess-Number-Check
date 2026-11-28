const request = require('supertest');
const app = require('../server');

describe('leaderboard-service', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST /scores rejects missing fields', async () => {
    const res = await request(app).post('/scores').send({ player: 'alice' });
    expect(res.status).toBe(400);
  });
});
