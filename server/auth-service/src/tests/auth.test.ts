import request from 'supertest';
import app from '../app.js';

describe('UrbanPulse Auth Service Integration Tests', () => {
  it('GET /api/v1/health should return 200 OK and health status envelope', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('message', 'UrbanPulse Auth Service is healthy');
    expect(res.body.data).toHaveProperty('service', 'urbanpulse-auth-service');
  });

  it('POST /api/v1/auth/register-tenant should validate required fields', async () => {
    const res = await request(app).post('/api/v1/auth/register-tenant').send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('success', false);
    expect(res.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('POST /api/v1/auth/login should reject invalid input payload', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      tenantSlug: 'invalid-slug',
      email: 'bad-email',
      password: 'short',
    });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('success', false);
  });
});
