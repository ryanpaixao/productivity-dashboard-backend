import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

import { SECRET, ALICE, auth } from './helpers.js';
import app from '../app.js';
import User from '../models/User.js';

afterEach(() => vi.restoreAllMocks());

describe('POST /api/auth/login', () => {
  it('gives the same answer for an unknown email and a wrong password', async () => {
    const hash = await bcrypt.hash('correct-password', 4);
    vi.spyOn(User, 'findOne').mockImplementation(async ({ email }) =>
      email === 'alice@example.com' ? { _id: ALICE, password: hash } : null,
    );

    const unknown = await request(app).post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'whatever1' });
    const wrong = await request(app).post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'wrong-password' });

    expect(unknown.status).toBe(401);
    expect(wrong.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  it('returns a token that expires', async () => {
    const hash = await bcrypt.hash('correct-password', 4);
    vi.spyOn(User, 'findOne').mockResolvedValue({ _id: new mongoose.Types.ObjectId(ALICE), password: hash });

    const res = await request(app).post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'correct-password' });

    expect(res.status).toBe(200);
    const payload = jwt.verify(res.body.token, SECRET);
    expect(payload.id).toBe(ALICE);
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  it('rejects a query object instead of an email string', async () => {
    const findOne = vi.spyOn(User, 'findOne');

    const res = await request(app).post('/api/auth/login')
      .send({ email: { $ne: null }, password: 'anything' });

    expect(res.status).toBe(401);
    expect(findOne).not.toHaveBeenCalled();
  });
});

describe('POST /api/auth/register', () => {
  it('stores a bcrypt hash, never the password', async () => {
    const create = vi.spyOn(User, 'create').mockImplementation(async (doc) => ({ _id: ALICE, ...doc }));

    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'long-enough-password' });

    expect(res.status).toBe(201);
    const saved = create.mock.calls[0][0];
    expect(saved.password).not.toBe('long-enough-password');
    expect(await bcrypt.compare('long-enough-password', saved.password)).toBe(true);
  });

  it('rejects a short password', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'short' });
    expect(res.status).toBe(400);
  });

  it('returns 409 for an email that is already registered', async () => {
    vi.spyOn(User, 'create').mockRejectedValue(Object.assign(new Error('dup'), { code: 11000 }));

    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'long-enough-password' });

    expect(res.status).toBe(409);
  });
});

describe('GET /api/auth/profile', () => {
  it('returns the signed-in user without the password hash', async () => {
    const select = vi.fn().mockResolvedValue({ _id: ALICE, name: 'Alice' });
    const findById = vi.spyOn(User, 'findById').mockReturnValue({ select });

    const res = await request(app).get('/api/auth/profile').set(auth(ALICE));

    expect(res.status).toBe(200);
    expect(findById).toHaveBeenCalledWith(ALICE);
    expect(select).toHaveBeenCalledWith('-password');
  });
});
