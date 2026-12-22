import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import taskRoutes from './routes/tasks.js';
import habitRoutes from './routes/habits.js';
import moodRoutes from './routes/moods.js';

// The Express app, without a database connection or a listening port, so tests
// can import it directly. server.js connects to MongoDB and starts it.
const app = express();

// Only the frontend's origin may call the API from a browser.
app.use(cors({ origin: process.env.FE_URI }));
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Backend is running 🚀');
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/moods', moodRoutes);

export default app;
