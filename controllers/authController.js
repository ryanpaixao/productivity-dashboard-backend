import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

import User from '../models/User.js';
import { getJwtSecret } from '../utils/jwtSecret.js';

const TOKEN_LIFETIME = '7d';
const MIN_PASSWORD_LENGTH = 8;
// Same message for an unknown email and a wrong password, so the login form
// can't be used to find out which emails have accounts.
const LOGIN_FAILED = 'Invalid email or password';

const signToken = (user) =>
  jwt.sign({ id: user._id.toString() }, getJwtSecret(), { algorithm: 'HS256', expiresIn: TOKEN_LIFETIME });

export const registerAuth = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({
      error: `Name, email and a password of at least ${MIN_PASSWORD_LENGTH} characters are required`,
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });
    res.status(201).json({ token: signToken(user) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Could not create account' });
  }
};

export const loginAuth = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(401).json({ error: LOGIN_FAILED });
  }

  try {
    const user = await User.findOne({ email });
    const isMatch = user ? await bcrypt.compare(password, user.password) : false;
    if (!isMatch) return res.status(401).json({ error: LOGIN_FAILED });

    res.json({ token: signToken(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not log in' });
  }
};

// The signed-in user's own profile, without the password hash.
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load profile' });
  }
};
