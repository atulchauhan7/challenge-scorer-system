import { getDatabase } from '../database';
import { Submission, LeaderboardEntry } from '../types';

export class DbService {
  async createSubmission(submission: Omit<Submission, 'id' | 'created_at'>): Promise<number> {
    const db = await getDatabase();
    const result = await db.run(
      `INSERT INTO submissions (username, challenge_type, score, feedback, file_data)
       VALUES (?, ?, ?, ?, ?)`,
      [
        submission.username,
        submission.challenge_type,
        submission.score,
        submission.feedback,
        submission.file_data
      ]
    );
    return result.lastID!;
  }

  async getLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
    const db = await getDatabase();
    return db.all(
      `SELECT username, MAX(score) as score, MAX(created_at) as created_at
       FROM submissions
       GROUP BY username
       ORDER BY score DESC
       LIMIT ?`,
      [limit]
    );
  }

  async getSubmissionById(id: number): Promise<Submission | null> {
    const db = await getDatabase();
    return db.get('SELECT * FROM submissions WHERE id = ?', [id]);
  }
}