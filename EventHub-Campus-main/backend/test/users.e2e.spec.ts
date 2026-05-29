import request from 'supertest';
import app from '../src/app';

describe('Users E2E (register -> login -> me)', () => {
  const email = `student_${Date.now()}@campus.de`;
  const password = 'secret123';
  const name = 'Test Student';

  it('should register, login, then access /users/me with token', async () => {
    // 1) Register
    const registerRes = await request(app)
      .post('/api/users/register')
      .send({ name, email, password });

    expect([200, 201]).toContain(registerRes.status);

    // 2) Login
    const loginRes = await request(app)
      .post('/api/users/login')
      .send({ email, password });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty('accessToken');

    const token = loginRes.body.accessToken as string;

    // 3) /me (protected)
    const meRes = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body).toHaveProperty('email', email);
  });

  it('should return 401 on /users/me without token', async () => {
    const res = await request(app).get('/api/users/me');
    expect(res.status).toBe(401);
  });
});
