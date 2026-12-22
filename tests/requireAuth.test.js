import { describe, it, expect, afterEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

import { SECRET, ALICE, tokenFor } from './helpers.js';
import app from '../app.js';
import { getJwtSecret } from '../utils/jwtSecret.js';

const someId = new mongoose.Types.ObjectId().toString();

// Every route that reads or changes a user's data.
const PROTECTED_ROUTES = [
  ['get', '/api/auth/profile'],
  ['get', '/api/tasks'], ['post', '/api/tasks'], ['put', `/api/tasks/${someId}`],
  ['patch', `/api/tasks/${someId}/toggle`], ['delete', `/api/tasks/${someId}`],
  ['get', '/api/habits'], ['post', '/api/habits'], ['put', `/api/habits/${someId}`],
  ['patch', `/api/habits/${someId}/toggle`], ['delete', `/api/habits/${someId}`],
  ['get', '/api/moods'], ['post', '/api/moods'], ['put', `/api/moods/${someId}`],
  ['delete', `/api/moods/${someId}`], ['get', '/api/moods/paginated'],
  ['get', '/api/moods/date-range'], ['get', '/api/moods/trends/daily'],
  ['get', '/api/moods/trends/weekly'], ['get', '/api/moods/trends/monthly'],
  ['get', '/api/moods/trends/yearly'],
];

describe('protected routes', () => {
  it.each(PROTECTED_ROUTES)('%s %s rejects a request with no token', async (method, path) => {
    const res = await request(app)[method](path);
    expect(res.status).toBe(401);
  });

  const badTokens = {
    'a malformed token': 'not-a-jwt',
    'a token signed with another secret': jwt.sign({ id: ALICE }, 'some-other-secret-of-sufficient-length'),
    'an expired token': tokenFor(ALICE, { expiresIn: -10 }),
    'an unsigned token (alg none)': jwt.sign({ id: ALICE }, null, { algorithm: 'none' }),
    'a token without a user id': jwt.sign({ foo: 'bar' }, SECRET),
  };

  it.each(Object.entries(badTokens))('rejects %s', async (_, token) => {
    const res = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  it('rejects a token sent without the Bearer scheme', async () => {
    const res = await request(app).get('/api/tasks').set('Authorization', tokenFor(ALICE));
    expect(res.status).toBe(401);
  });
});

describe('removed routes', () => {
  it('no longer lists every user', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(404);
  });
});

describe('getJwtSecret', () => {
  afterEach(() => { process.env.JWT_SECRET = SECRET; });

  it('throws when JWT_SECRET is missing', () => {
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow(/JWT_SECRET/);
  });

  it('throws when JWT_SECRET is too short', () => {
    process.env.JWT_SECRET = 'short';
    expect(() => getJwtSecret()).toThrow(/at least 32/);
  });
});
