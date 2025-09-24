import request from 'supertest';
import app from '../index.js';

describe('Blog API', () => {
  it('should get all blog posts (public)', async () => {
    const res = await request(app).get('/api/blog');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
