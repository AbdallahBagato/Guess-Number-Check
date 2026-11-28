const request = require('supertest');
const app = require('../server');

describe('frontend', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET / renders the home page', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toMatch(/GuessNumber Arena/);
    expect(res.text).toMatch(/Start/);
  });
});
