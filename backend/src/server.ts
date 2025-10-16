import express from 'express';
import cors from 'cors';
import { submissionsRouter } from './routes/submissions';
import { leaderboardRouter } from './routes/leaderboard';
import { initializeDatabase } from './database';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase();

// Routes
app.use('/api/submissions', submissionsRouter);
app.use('/api/leaderboard', leaderboardRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});