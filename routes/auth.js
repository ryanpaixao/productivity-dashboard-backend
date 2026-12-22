import express from 'express';

import { registerAuth, loginAuth, getProfile } from '../controllers/authController.js';
import requireAuth from '../middleware/requireAuth.js';

const router = express.Router();

router.post('/register', registerAuth);
router.post('/login', loginAuth);
router.get('/profile', requireAuth, getProfile);

export default router;
