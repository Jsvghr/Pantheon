import request from 'supertest';
import app from '../index.js';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import jwt from 'jsonwebtoken';

describe('Tickets Advanced Features', () => {
  let admin, user, adminToken, userToken, ticket;

  beforeAll(async () => {
    await User.deleteMany({});
    await Ticket.deleteMany({});
    admin = await User.create({ username: 'admin', email: 'admin@a.com', password: 'pass', role: 'admin' });
    user = await User.create({ username: 'user', email: 'user@a.com', password: 'pass', role: 'user' });
    adminToken = jwt.sign({ id: admin._id }, process.env.JWT_SECRET);
    userToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    ticket = await Ticket.create({ title: 'T1', description: 'D1', user: user._id, priority: 'critical' });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('admin assignment creates assignHistory', async () => {
    const res = await request(app)
      .put(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignedTo: admin._id });
    expect(res.statusCode).toBe(200);
    expect(res.body.assignedTo).toBe(admin._id.toString());
    expect(res.body.assignHistory.length).toBeGreaterThan(0);
    expect(res.body.assignHistory[0].to).toBe(admin._id.toString());
  });

  it('user can add a comment', async () => {
    const res = await request(app)
      .put(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ comment: 'This is a comment' });
    expect(res.statusCode).toBe(200);
    expect(res.body.comments.length).toBeGreaterThan(0);
    expect(res.body.comments[res.body.comments.length-1].text).toBe('This is a comment');
  });

  it('ticket supports critical priority', async () => {
    const res = await request(app)
      .put(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ priority: 'critical' });
    expect(res.statusCode).toBe(200);
    expect(res.body.priority).toBe('critical');
  });
});
