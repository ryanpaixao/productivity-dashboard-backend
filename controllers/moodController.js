import Mood from '../models/Mood.js';
import makeOwnedCrud from './ownedCrud.js';
import {
  getDailyAverages,
  getWeeklyAverages,
  getMonthlyAverages,
  getYearlyAverages,
  getMoodRatingsByDateRange,
  getPaginatedMoodRatings
} from '../services/moodService.js';

import { DATE_GRANULARITY } from '../constants/DATE_GRANULARITY.js';

// Every handler uses req.userId from the verified token (see middleware/requireAuth.js),
// never a userId from the query string or body.
const crud = makeOwnedCrud(Mood, ['rating']);

const serverError = (res, err) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
};

// Get Moods by date range
export const getMoodsByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const results = await getMoodRatingsByDateRange(
      req.userId,
      startDate,
      endDate
    );

    res.status(200).json(results);
  } catch (err) {
    serverError(res, err);
  }
};

// Get Moods with paginated ratings
export const getPaginatedMoods = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
    const skip = (page - 1) * limit;

    const results = await getPaginatedMoodRatings(page, limit, req.userId, skip);

    res.status(200).json(results);
  } catch (err) {
    serverError(res, err);
  }
};

// Get Mood Trends Daily
export const getMoodTrendsDaily = async (req, res) => {
  try {
    const granularity = DATE_GRANULARITY.DAILY;
    const results = await getDailyAverages(
      req.userId,
      granularity
    );

    res.status(200).json(results);
  } catch (err) {
    serverError(res, err);
  }
};

// GET Mood Trends Weekly
export const getMoodTrendsWeekly = async (req, res) => {
  try {
    const granularity = DATE_GRANULARITY.WEEKLY;
    const results = await getWeeklyAverages(
      req.userId,
      granularity
    );

    res.status(200).json(results);
  } catch (err) {
    serverError(res, err);
  }
};

// GET Mood Trends Monthly
export const getMoodTrendsMonthly = async (req, res) => {
  try {
    const granularity = DATE_GRANULARITY.MONTHLY;
    const results = await getMonthlyAverages(
      req.userId,
      granularity
    );

    res.status(200).json(results);
  } catch (err) {
    serverError(res, err);
  }
};

// GET Mood Trends Yearly
export const getMoodTrendsYearly = async (req, res) => {
  try {
    const granularity = DATE_GRANULARITY.YEARLY;
    const results = await getYearlyAverages(
      req.userId,
      granularity
    );

    res.status(200).json(results);
  } catch (err) {
    serverError(res, err);
  }
};

export const getMoods = crud.list;
export const createMood = crud.create;
export const updateMood = crud.update;
export const deleteMood = crud.remove;
