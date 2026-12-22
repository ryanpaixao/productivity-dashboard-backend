import express from 'express';
import {
  getMoods,
  getMoodsByDateRange,
  getPaginatedMoods,
  getMoodTrendsDaily,
  getMoodTrendsWeekly,
  getMoodTrendsMonthly,
  getMoodTrendsYearly,
  createMood,
  updateMood,
  deleteMood
} from '../controllers/moodController.js';
import requireAuth from '../middleware/requireAuth.js';

const router = express.Router();

// Every route below needs a signed-in user.
router.use(requireAuth);

// GET
router.get('/', getMoods);
router.get('/date-range', getMoodsByDateRange);
router.get('/paginated', getPaginatedMoods);
router.get('/trends/daily', getMoodTrendsDaily);
router.get('/trends/weekly', getMoodTrendsWeekly);
router.get('/trends/monthly', getMoodTrendsMonthly);
router.get('/trends/yearly', getMoodTrendsYearly);

// POST
router.post('/', createMood);

// PUT
router.put('/:id', updateMood);

// DELETE
router.delete('/:id', deleteMood);

export default router;
