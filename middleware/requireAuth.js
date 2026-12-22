import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwtSecret.js';

// Rejects requests without a valid "Authorization: Bearer <token>" header.
// On success, req.userId is the ID of the signed-in user. Controllers must use
// it to scope every query, never a userId sent by the client.
const requireAuth = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (!payload.id) throw new Error('token has no user id');
    req.userId = payload.id;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export default requireAuth;
