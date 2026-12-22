// Load .env first: imports run in order, before any of the code below.
import 'dotenv/config';

import app from './app.js';
import connectDB from './config/db.js';
import { getJwtSecret } from './utils/jwtSecret.js';

// Refuse to start with a missing or weak JWT secret.
getJwtSecret();

const PORT = process.env.PORT || 5000;

await connectDB();
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
