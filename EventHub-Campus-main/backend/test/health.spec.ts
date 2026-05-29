import request from 'supertest';
import app from '../src/app';

describe('Health', () => {
  it('GET /api/health should return UP', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'UP' });
  });
});
