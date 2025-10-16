import { Router } from 'express';
import multer from 'multer';
import { ValidationService } from '../services/validationService';
import { ScoringService } from '../services/scoringService';
import { DbService } from '../services/dbService';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

const validationService = new ValidationService();
const scoringService = new ScoringService();
const dbService = new DbService();

router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { username, challengeType } = req.body;
    const file = req.file;

    // Validate
    validationService.validateUsername(username);
    validationService.validateFile(file!, challengeType);

    // Score
    const fileData = file!.buffer.toString('utf-8');
    const result = await scoringService.scoreSubmission(fileData, challengeType);

    // Store
    const submissionId = await dbService.createSubmission({
      username,
      challenge_type: challengeType,
      score: result.score,
      feedback: result.feedback,
      file_data: fileData
    });

    res.json({
      success: true,
      submissionId,
      score: result.score,
      feedback: result.feedback,
      metrics: result.metrics
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export const submissionsRouter = router;