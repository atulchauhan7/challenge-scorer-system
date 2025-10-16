import { Router } from 'express';
import { DbService } from '../services/dbService';

const router = Router();
const dbService = new DbService();

router.get('/', async (req, res) => {
  try {
    const leaderboard = await dbService.getLeaderboard(10);
    res.json({ success: true, data: leaderboard });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard'
    });
  }
});

export const leaderboardRouter = router;