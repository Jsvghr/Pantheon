import request from 'supertest';
import app from '../index.js';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import jwt from 'jsonwebtoken';

describe('Tickets RBAC', () => {
  let admin, moderator, user, adminToken, modToken, userToken, ticket;

  beforeAll(async () => {
    await User.deleteMany({});
    await Ticket.deleteMany({});
    admin = await User.create({ username: 'admin', email: 'admin@test.com', password: 'pass', role: 'admin' });
    moderator = await User.create({ username: 'mod', email: 'mod@test.com', password: 'pass', role: 'moderator' });
    user = await User.create({ username: 'user', email: 'user@test.com', password: 'pass', role: 'user' });
    adminToken = jwt.sign({ id: admin._id }, process.env.JWT_SECRET);
    modToken = jwt.sign({ id: moderator._id }, process.env.JWT_SECRET);
    userToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    ticket = await Ticket.create({ title: 'T1', description: 'D1', user: user._id });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('admin can assign and change status', async () => {
    const res = await request(app)
      .put(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignedTo: moderator._id, status: 'in-progress' });
    expect(res.statusCode).toBe(200);
    expect(res.body.assignedTo).toBe(moderator._id.toString());
    expect(res.body.status).toBe('in-progress');
  });

  it('moderator can update but not close', async () => {
    const res = await request(app)
      .put(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${modToken}`)
      .send({ description: 'mod update', status: 'resolved' });
    expect(res.statusCode).toBe(200);
    expect(res.body.description).toBe('mod update');
    expect(res.body.status).not.toBe('resolved');
  });

  it('user can update own ticket but not assign/status', async () => {
    const res = await request(app)
      .put(`/api/tickets/${ticket._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ description: 'user update', status: 'resolved', assignedTo: admin._id });
    expect(res.statusCode).toBe(200);
    expect(res.body.description).toBe('user update');
    expect(res.body.status).not.toBe('resolved');
    expect(res.body.assignedTo).not.toBe(admin._id.toString());
  });

  it('user cannot update others tickets', async () => {
    const otherTicket = await Ticket.create({ title: 'T2', description: 'D2', user: admin._id });
    const res = await request(app)
      .put(`/api/tickets/${otherTicket._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ description: 'should fail' });
    expect(res.statusCode).toBe(403);
  });
});
