import express from 'express';
import { getHabits, createHabit, updateHabit, deleteHabit, toggleHabit } from '../controllers/habitController.js';
import requireAuth from '../middleware/requireAuth.js';

const router = express.Router();

// Every route below needs a signed-in user.
router.use(requireAuth);

router.get('/', getHabits);
router.post('/', createHabit);
router.put('/:id', updateHabit);
router.patch('/:id/toggle', toggleHabit);
router.delete('/:id', deleteHabit);

export default router;
