export class ValidationService {
  validateUsername(username: string): void {
    if (!username || username.trim().length === 0) {
      throw new Error('Username is required');
    }
    if (username.length > 50) {
      throw new Error('Username must be 50 characters or less');
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      throw new Error('Username can only contain letters, numbers, hyphens, and underscores');
    }
  }

  validateFile(file: Express.Multer.File, challengeType: string): void {
    if (!file) {
      throw new Error('File is required');
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new Error('File size must be under 5MB');
    }

    if (challengeType === 'iris') {
      if (file.mimetype !== 'text/csv' && !file.originalname.endsWith('.csv')) {
        throw new Error('Iris challenge requires CSV file');
      }
    } else if (challengeType === 'tagging') {
      if (file.mimetype !== 'application/json' && !file.originalname.endsWith('.json')) {
        throw new Error('Tagging challenge requires JSON file');
      }
    }
  }
}