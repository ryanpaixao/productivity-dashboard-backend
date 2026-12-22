import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

export const SECRET = 'test-secret-that-is-at-least-32-characters';
process.env.JWT_SECRET = SECRET;

export const ALICE = new mongoose.Types.ObjectId().toString();
export const BOB = new mongoose.Types.ObjectId().toString();

export const tokenFor = (userId, options = {}) =>
  jwt.sign({ id: userId }, SECRET, { algorithm: 'HS256', expiresIn: '1h', ...options });

export const auth = (userId) => ({ Authorization: `Bearer ${tokenFor(userId)}` });
