import request from 'supertest';
import app from '../index.js';

describe('Tickets API', () => {
  it('should reject unauthenticated ticket creation', async () => {
    const res = await request(app).post('/api/tickets').send({ title: 'Test', description: 'Test desc' });
    expect(res.statusCode).toBe(401);
  });
});
