import { spawn } from 'child_process';
import { ScoringResult } from '../types';

export class ScoringService {
  async scoreSubmission(
    fileData: string,
    challengeType: string
  ): Promise<ScoringResult> {
    return new Promise((resolve, reject) => {
      const python = spawn('python3', [
        '../scorer/src/scorer.py',
        '--challenge-type',
        challengeType,
        '--data',
        fileData
      ]);

      let stdout = '';
      let stderr = '';

      python.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      python.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      python.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Scoring failed: ${stderr}`));
          return;
        }

        try {
          const result = JSON.parse(stdout);
          resolve(result);
        } catch (error) {
          reject(new Error('Failed to parse scoring result'));
        }
      });
    });
  }
}