import request from 'supertest';
import app from '../index.js';

describe('Auth API', () => {
  it('should reject unauthenticated access to tickets', async () => {
    const res = await request(app).get('/api/tickets');
    expect(res.statusCode).toBe(401);
  });
});
