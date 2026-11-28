const request = require('supertest');
const app = require('../server');

describe('game-service', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST /rooms/:id/guess rejects invalid id', async () => {
    const res = await request(app)
      .post('/rooms/not-a-real-id/guess')
      .send({ player: 'alice', number: 50 });
    expect(res.status).toBe(400);
  });
});
