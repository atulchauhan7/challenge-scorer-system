import { ValidationService } from '../services/validationService';

describe('ValidationService', () => {
  const validationService = new ValidationService();

  describe('validateUsername', () => {
    it('should accept valid usernames', () => {
      expect(() => validationService.validateUsername('john_doe')).not.toThrow();
      expect(() => validationService.validateUsername('user123')).not.toThrow();
      expect(() => validationService.validateUsername('test-user')).not.toThrow();
    });

    it('should reject empty username', () => {
      expect(() => validationService.validateUsername('')).toThrow('Username is required');
    });

    it('should reject username with invalid characters', () => {
      expect(() => validationService.validateUsername('user@123')).toThrow(
        'Username can only contain letters, numbers, hyphens, and underscores'
      );
    });

    it('should reject username longer than 50 characters', () => {
      const longUsername = 'a'.repeat(51);
      expect(() => validationService.validateUsername(longUsername)).toThrow(
        'Username must be 50 characters or less'
      );
    });
  });

  describe('validateFile', () => {
    it('should accept valid CSV for iris challenge', () => {
      const mockFile = {
        originalname: 'predictions.csv',
        mimetype: 'text/csv',
        size: 1024,
      } as Express.Multer.File;

      expect(() => validationService.validateFile(mockFile, 'iris')).not.toThrow();
    });

    it('should accept valid JSON for tagging challenge', () => {
      const mockFile = {
        originalname: 'predictions.json',
        mimetype: 'application/json',
        size: 1024,
      } as Express.Multer.File;

      expect(() => validationService.validateFile(mockFile, 'tagging')).not.toThrow();
    });

    it('should reject file larger than 5MB', () => {
      const mockFile = {
        originalname: 'large.csv',
        mimetype: 'text/csv',
        size: 6 * 1024 * 1024,
      } as Express.Multer.File;

      expect(() => validationService.validateFile(mockFile, 'iris')).toThrow(
        'File size must be under 5MB'
      );
    });
  });
});