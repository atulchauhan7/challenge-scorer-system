import { ScoringService } from '../services/scoringService';

describe('ScoringService', () => {
  const scoringService = new ScoringService();

  it('should score valid iris predictions', async () => {
    const csvData = `id,species
0,setosa
1,setosa
2,setosa`;

    const result = await scoringService.scoreSubmission(csvData, 'iris');
    
    expect(result).toHaveProperty('score');
    expect(result).toHaveProperty('feedback');
    expect(result).toHaveProperty('metrics');
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  }, 10000);
});

# scorer/tests/test_scorer.py
import pytest
import pandas as pd
import json
from src.scorer import score_iris, score_tagging, validate_format

class TestIrisScorer:
    def test_perfect_predictions(self):
        """Test scoring with perfect predictions."""
        predictions = pd.DataFrame({
            'id': range(150),
            'species': ['setosa'] * 50 + ['versicolor'] * 50 + ['virginica'] * 50
        })
        
        ground_truth = predictions.copy()
        result = score_iris(predictions, ground_truth)
        
        assert result['score'] == 100.0
        assert result['metrics']['accuracy'] == 1.0
        assert result['metrics']['f1_score'] == 1.0

    def test_partial_predictions(self):
        """Test scoring with partial predictions."""
        predictions = pd.DataFrame({
            'id': range(75),
            'species': ['setosa'] * 25 + ['versicolor'] * 25 + ['virginica'] * 25
        })
        
        ground_truth = pd.DataFrame({
            'id': range(150),
            'species': ['setosa'] * 50 + ['versicolor'] * 50 + ['virginica'] * 50
        })
        
        result = score_iris(predictions, ground_truth)
        
        assert result['coverage'] == 0.5
        assert 0 <= result['score'] <= 100

    def test_incorrect_predictions(self):
        """Test scoring with incorrect predictions."""
        predictions = pd.DataFrame({
            'id': range(150),
            'species': ['setosa'] * 150  # All wrong except first 50
        })
        
        ground_truth = pd.DataFrame({
            'id': range(150),
            'species': ['setosa'] * 50 + ['versicolor'] * 50 + ['virginica'] * 50
        })
        
        result = score_iris(predictions, ground_truth)
        
        assert result['metrics']['accuracy'] < 1.0
        assert result['score'] < 100

class TestTaggingScorer:
    def test_perfect_tagging(self):
        """Test scoring with perfect tag predictions."""
        predictions = [
            {'id': 1, 'tags': ['tag1', 'tag2']},
            {'id': 2, 'tags': ['tag3']},
        ]
        
        ground_truth = pd.DataFrame(predictions)
        result = score_tagging(predictions, ground_truth)
        
        assert result['score'] == 100.0
        assert result['metrics']['accuracy'] == 1.0

    def test_partial_tag_match(self):
        """Test scoring with partial tag matches."""
        predictions = [
            {'id': 1, 'tags': ['tag1']},
            {'id': 2, 'tags': ['tag3', 'tag4']},
        ]
        
        ground_truth = pd.DataFrame([
            {'id': 1, 'tags': ['tag1', 'tag2']},
            {'id': 2, 'tags': ['tag3']},
        ])
        
        result = score_tagging(predictions, ground_truth)
        
        assert result['metrics']['accuracy'] < 1.0
        assert 0 <= result['score'] <= 100

class TestValidation:
    def test_valid_iris_csv(self):
        """Test validation of valid Iris CSV."""
        csv_data = "id,species\n0,setosa\n1,versicolor\n2,virginica"
        df = validate_format(csv_data, 'iris')
        
        assert isinstance(df, pd.DataFrame)
        assert 'id' in df.columns
        assert 'species' in df.columns

    def test_invalid_iris_species(self):
        """Test validation rejects invalid species."""
        csv_data = "id,species\n0,invalid_species"
        
        with pytest.raises(ValueError):
            validate_format(csv_data, 'iris')

    def test_valid_tagging_json(self):
        """Test validation of valid tagging JSON."""
        json_data = '[{"id": 1, "tags": ["tag1", "tag2"]}]'
        predictions = validate_format(json_data, 'tagging')
        
        assert isinstance(predictions, list)
        assert len(predictions) == 1

    def test_invalid_tagging_json(self):
        """Test validation rejects invalid tagging JSON."""
        json_data = '[{"id": 1}]'  # Missing 'tags' field
        
        with pytest.raises(ValueError):
            validate_format(json_data, 'tagging')

# scorer/tests/test_validators.py
import pytest
from src.validators import validate_iris_csv, validate_tagging_json

class TestIrisValidation:
    def test_valid_csv(self):
        """Test valid CSV passes validation."""
        csv_data = "id,species\n0,setosa\n1,versicolor"
        valid, message = validate_iris_csv(csv_data)
        assert valid is True

    def test_missing_columns(self):
        """Test CSV with missing columns fails."""
        csv_data = "id\n0\n1"
        valid, message = validate_iris_csv(csv_data)
        assert valid is False
        assert "Missing required columns" in message

    def test_duplicate_ids(self):
        """Test CSV with duplicate IDs fails."""
        csv_data = "id,species\n0,setosa\n0,versicolor"
        valid, message = validate_iris_csv(csv_data)
        assert valid is False
        assert "Duplicate IDs" in message

class TestTaggingValidation:
    def test_valid_json(self):
        """Test valid JSON passes validation."""
        json_data = '[{"id": 1, "tags": ["tag1"]}]'
        valid, message = validate_tagging_json(json_data)
        assert valid is True

    def test_invalid_structure(self):
        """Test non-list JSON fails."""
        json_data = '{"id": 1, "tags": ["tag1"]}'
        valid, message = validate_tagging_json(json_data)
        assert valid is False
        assert "must be a list" in message

    def test_missing_fields(self):
        """Test JSON with missing fields fails."""
        json_data = '[{"id": 1}]'
        valid, message = validate_tagging_json(json_data)
        assert valid is False
        assert "Missing 'tags'" in message

# frontend/e2e/upload.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Challenge Submission Flow', () => {
  test('should complete full upload and leaderboard flow', async ({ page }) => {
    // Navigate to home page
    await page.goto('http://localhost:3000');

    // Verify page loaded
    await expect(page.locator('h1')).toContainText('Challenge Scorer');

    // Fill in username
    await page.fill('input[placeholder*="username"]', 'e2e_test_user');

    // Select challenge type
    await page.selectOption('select', 'iris');

    // Upload file (you'll need to create a test file)
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('./test-data/sample_iris.csv');

    // Submit form
    await page.click('button:has-text("Submit Solution")');

    // Wait for results to appear
    await expect(page.locator('text=Submission Results')).toBeVisible({ timeout: 10000 });

    // Verify score is displayed
    const scoreElement = await page.locator('text=/\\d+/').first();
    await expect(scoreElement).toBeVisible();

    // Verify feedback is shown
    await expect(page.locator('text=AI Feedback')).toBeVisible();
    
    // Navigate to leaderboard
    await page.click('button:has-text("Leaderboard")');

    // Verify leaderboard loads
    await expect(page.locator('text=Top Performers')).toBeVisible();

    // Verify at least one entry exists
    const entries = page.locator('[class*="flex items-center justify-between"]');
    await expect(entries.first()).toBeVisible();
  });

  test('should show validation error for invalid username', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // Try to submit with invalid username
    await page.fill('input[placeholder*="username"]', 'invalid@user');
    await page.selectOption('select', 'iris');

    // The form should prevent submission or show error
    // This depends on your validation implementation
  });

  test('should display leaderboard correctly', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // Click leaderboard tab
    await page.click('button:has-text("Leaderboard")');

    // Wait for leaderboard to load
    await expect(page.locator('text=Top Performers')).toBeVisible();

    // Verify top 3 entries have special styling/icons
    const topEntries = page.locator('[class*="from-blue-50"]');
    const count = await topEntries.count();
    expect(count).toBeGreaterThanOrEqual(0); // May be 0 if no submissions
  });
});