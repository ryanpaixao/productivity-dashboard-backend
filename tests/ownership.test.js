import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';

import { ALICE, BOB, auth } from './helpers.js';
import app from '../app.js';
import Task from '../models/Task.js';
import Habit from '../models/Habit.js';
import Mood from '../models/Mood.js';

// These tests replace the Mongoose model methods with spies, so no database is
// needed. They check the filters each route sends to MongoDB: every query must
// be limited to the user in the token, whatever userId the client sends.
afterEach(() => vi.restoreAllMocks());

const itemId = new mongoose.Types.ObjectId().toString();

describe.each([
  ['tasks', Task],
  ['habits', Habit],
])('/api/%s', (resource, Model) => {
  it('lists only the signed-in user\'s items, ignoring a userId in the query', async () => {
    const find = vi.spyOn(Model, 'find').mockResolvedValue([]);

    const res = await request(app).get(`/api/${resource}?userId=${BOB}`).set(auth(ALICE));

    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ userId: ALICE });
  });

  it('creates items for the signed-in user, ignoring a userId in the body', async () => {
    const create = vi.spyOn(Model, 'create').mockImplementation(async (doc) => doc);

    const res = await request(app)
      .post(`/api/${resource}`)
      .set(auth(ALICE))
      .send({ title: 'Read', userId: BOB, _id: itemId });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith({ title: 'Read', userId: ALICE });
  });

  it('returns 404 when updating another user\'s item', async () => {
    // MongoDB finds nothing, because the filter includes Alice's userId.
    const update = vi.spyOn(Model, 'findOneAndUpdate').mockResolvedValue(null);

    const res = await request(app)
      .put(`/api/${resource}/${itemId}`)
      .set(auth(ALICE))
      .send({ title: 'Changed', userId: ALICE });

    expect(res.status).toBe(404);
    expect(update).toHaveBeenCalledWith(
      { _id: itemId, userId: ALICE },
      { $set: { title: 'Changed' } },
      expect.any(Object),
    );
  });

  it('only toggles the signed-in user\'s item', async () => {
    const update = vi.spyOn(Model, 'findOneAndUpdate').mockResolvedValue({ _id: itemId, completed: true });

    const res = await request(app)
      .patch(`/api/${resource}/${itemId}/toggle`)
      .set(auth(ALICE))
      .send({ completed: true });

    expect(res.status).toBe(200);
    expect(update.mock.calls[0][0]).toEqual({ _id: itemId, userId: ALICE });
  });

  it('rejects a toggle without a true/false value', async () => {
    const res = await request(app)
      .patch(`/api/${resource}/${itemId}/toggle`)
      .set(auth(ALICE))
      .send({ completed: 'yes' });

    expect(res.status).toBe(400);
  });

  it('returns 404 when deleting another user\'s item', async () => {
    const remove = vi.spyOn(Model, 'findOneAndDelete').mockResolvedValue(null);

    const res = await request(app).delete(`/api/${resource}/${itemId}`).set(auth(ALICE));

    expect(res.status).toBe(404);
    expect(remove).toHaveBeenCalledWith({ _id: itemId, userId: ALICE });
  });

  it('returns 404 for an invalid id instead of a server error', async () => {
    const res = await request(app).delete(`/api/${resource}/not-an-id`).set(auth(ALICE));
    expect(res.status).toBe(404);
  });
});

describe('/api/moods', () => {
  it('creates a mood for the signed-in user with only its rating', async () => {
    const create = vi.spyOn(Mood, 'create').mockImplementation(async (doc) => doc);

    await request(app).post('/api/moods').set(auth(ALICE)).send({ rating: 4, userId: BOB });

    expect(create).toHaveBeenCalledWith({ rating: 4, userId: ALICE });
  });

  it('pages through only the signed-in user\'s moods', async () => {
    const chain = { sort: () => chain, skip: () => chain, limit: () => chain, lean: async () => [] };
    const find = vi.spyOn(Mood, 'find').mockReturnValue(chain);
    const count = vi.spyOn(Mood, 'countDocuments').mockResolvedValue(0);

    const res = await request(app).get(`/api/moods/paginated?userId=${BOB}`).set(auth(ALICE));

    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ userId: ALICE });
    expect(count).toHaveBeenCalledWith({ userId: ALICE });
  });

  it.each(['daily', 'weekly', 'monthly', 'yearly'])(
    'computes %s trends from only the signed-in user\'s moods', async (period) => {
      const aggregate = vi.spyOn(Mood, 'aggregate').mockResolvedValue([]);

      const res = await request(app).get(`/api/moods/trends/${period}?userId=${BOB}`).set(auth(ALICE));

      expect(res.status).toBe(200);
      const match = aggregate.mock.calls[0][0][0].$match;
      expect(match.userId.toString()).toBe(ALICE);
    },
  );
});
