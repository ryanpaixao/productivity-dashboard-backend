import express from 'express';
import { getTasks, createTask, updateTask, deleteTask, toggleTask } from '../controllers/taskController.js';
import requireAuth from '../middleware/requireAuth.js';

const router = express.Router();

// Every route below needs a signed-in user.
router.use(requireAuth);

router.get('/', getTasks);
router.post('/', createTask);
router.put('/:id', updateTask);
router.patch('/:id/toggle', toggleTask);
router.delete('/:id', deleteTask);

export default router;
