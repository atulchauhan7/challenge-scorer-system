import { DbService } from '../services/dbService';
import { initializeDatabase } from '../database';

describe('DbService', () => {
  const dbService = new DbService();

  beforeAll(async () => {
    await initializeDatabase();
  });

  it('should create a submission and retrieve it', async () => {
    const submission = {
      username: 'testuser',
      challenge_type: 'iris' as const,
      score: 85.5,
      feedback: 'Good job!',
      file_data: 'test,data',
    };

    const id = await dbService.createSubmission(submission);
    expect(id).toBeGreaterThan(0);

    const retrieved = await dbService.getSubmissionById(id);
    expect(retrieved).toBeTruthy();
    expect(retrieved?.username).toBe('testuser');
    expect(retrieved?.score).toBe(85.5);
  });

  it('should return top scores in leaderboard', async () => {
    // Create multiple submissions
    await dbService.createSubmission({
      username: 'user1',
      challenge_type: 'iris',
      score: 90,
      feedback: 'Great!',
      file_data: 'data1',
    });

    await dbService.createSubmission({
      username: 'user2',
      challenge_type: 'iris',
      score: 95,
      feedback: 'Excellent!',
      file_data: 'data2',
    });

    const leaderboard = await dbService.getLeaderboard(10);
    expect(leaderboard.length).toBeGreaterThan(0);
    expect(leaderboard[0].score).toBeGreaterThanOrEqual(leaderboard[1]?.score || 0);
  });
});