import request from 'supertest';
import app from '../index.js';

describe('Tickets API Edge Cases', () => {
  it('should not allow creating a ticket with missing fields', async () => {
    const res = await request(app).post('/api/tickets').send({ title: '' });
    expect(res.statusCode).toBe(400);
  });

  it('should not allow unauthorized ticket deletion', async () => {
    // Simulate unauthorized user (no token)
    const res = await request(app).delete('/api/tickets/123456789012');
    expect(res.statusCode).toBe(401);
  });
});
