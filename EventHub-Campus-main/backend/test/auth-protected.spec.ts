import request from 'supertest';
import app  from '../src/app';

describe('Protected routes without token', () => {
  it('GET /api/users/me should return 401 without token', async () => {
    const res = await request(app).get('/api/users/me');

    expect(res.status).toBe(401);
  });

  it('POST /api/events should return 401 without token', async () => {
    //const app = createApp();
    const res = await request(app).post('/api/events').send({
      title: 'Test Event',
      description: 'Test',
      category: 'TEST',
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
      capacity: 10,
      venueId: 'fake'
    });

    expect(res.status).toBe(401);
  });
});

