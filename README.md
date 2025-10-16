# Challenge Scorer System

A full-stack submission evaluation platform with AI-powered feedback.

## Features

✅ File upload with validation (CSV/JSON)
✅ Automated scoring with ML metrics (Accuracy, F1, Precision, Recall)
✅ AI-generated personalized feedback (≤150 words)
✅ Real-time leaderboard with top 10 performers
✅ Comprehensive test coverage (Unit + E2E)
✅ CI/CD pipeline with GitHub Actions

## Quick Start

See [RUNBOOK.md](docs/RUNBOOK.md) for detailed setup instructions.

```bash
# Install dependencies
npm run install:all

# Start development servers
npm run dev

# Run tests
npm test
```

## Documentation

- [ARCHITECTURE.md](docs/ARCHITECTURE.md) - System design and architecture
- [RUNBOOK.md](docs/RUNBOOK.md) - Setup and operation guide
- [DECISIONS.md](docs/DECISIONS.md) - Design decisions and trade-offs
- [RUBRIC.md](docs/RUBRIC.md) - Evaluation criteria
- [AI_USAGE_LOG.md](docs/AI_USAGE_LOG.md) - AI integration details

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript, SQLite
- **Scorer**: Python 3.11, scikit-learn, pandas
- **AI**: OpenAI/Anthropic with fallback
- **Testing**: Jest, Pytest, Playwright
- **CI/CD**: GitHub Actions

## Project Structure

```
challenge-scorer/
├── backend/          # Node.js API
├── frontend/         # Next.js app
├── scorer/           # Python scorer
├── docs/             # Documentation
├── sample_data/      # Test files
└── .github/          # CI workflows
```

# ARCHITECTURE.md

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Browser                        │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │          Next.js Frontend (Port 3000)                │   │
│  │  - Upload Form Component                             │   │
│  │  - Feedback Display Component                        │   │
│  │  - Leaderboard Component                             │   │
│  └─────────────────┬───────────────────────────────────┘   │
└────────────────────┼─────────────────────────────────────────┘
                     │ HTTP/REST
                     │
┌────────────────────▼─────────────────────────────────────────┐
│          Node.js Backend API (Port 3001)                     │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Routes                                                │   │
│  │  POST /api/submissions                                │   │
│  │  GET  /api/leaderboard                                │   │
│  └──────────────┬───────────────────────────────────────┘   │
│                 │                                             │
│  ┌──────────────▼───────────────────────────────────────┐   │
│  │ Services                                              │   │
│  │  - ValidationService (format checks)                  │   │
│  │  - ScoringService (Python subprocess)                 │   │
│  │  - DbService (SQLite operations)                      │   │
│  └──────────┬───────────────────────┬───────────────────┘   │
└─────────────┼───────────────────────┼───────────────────────┘
              │                       │
              │ Subprocess            │ SQLite
              │                       │
┌─────────────▼────────────┐  ┌──────▼──────────────────────┐
│  Python Scorer Module    │  │   SQLite Database           │
│                          │  │                             │
│  - scorer.py             │  │  submissions table:         │
│  - ai_feedback.py        │  │   - id (PK)                 │
│  - validators.py         │  │   - username                │
│                          │  │   - challenge_type          │
│  Metrics:                │  │   - score                   │
│  - Accuracy              │  │   - feedback                │
│  - F1 Score              │  │   - file_data               │
│  - Precision/Recall      │  │   - created_at              │
│                          │  │                             │
│  AI Integration:         │  │  Indexes:                   │
│  - OpenAI API (live)     │  │   - idx_score (DESC)        │
│  - Fallback (rule-based) │  │   - idx_username            │
└──────────────────────────┘  └─────────────────────────────┘
```

### Sequence Diagram - Submission Flow

```
User → Frontend → Backend → Python Scorer → AI Service → Database
  │        │          │            │              │           │
  │─Submit─▶          │            │              │           │
  │        │──POST────▶            │              │           │
  │        │   /api/  │            │              │           │
  │        │submissions            │              │           │
  │        │          │            │              │           │
  │        │          │─Validate───▶              │           │
  │        │          │   Input    │              │           │
  │        │          │            │              │           │
  │        │          │─Spawn──────▶              │           │
  │        │          │  Process   │              │           │
  │        │          │            │              │           │
  │        │          │            │─Load Ground──│           │
  │        │          │            │  Truth       │           │
  │        │          │            │              │           │
  │        │          │            │─Calculate────│           │
  │        │          │            │  Metrics     │           │
  │        │          │            │              │           │
  │        │          │            │─Generate─────▶           │
  │        │          │            │  Feedback    │           │
  │        │          │            │              │           │
  │        │          │            │◀─Feedback────│           │
  │        │          │            │              │           │
  │        │          │◀─Results───│              │           │
  │        │          │   (JSON)   │              │           │
  │        │          │            │              │           │
  │        │          │─Store──────────────────────────────────▶
  │        │          │            │              │           │
  │        │◀─Response│            │              │           │
  │◀Display│          │            │              │           │
  │ Results│          │            │              │           │
```

### Component Details

#### Frontend (Next.js 14)
- **Technology**: React Server Components + Client Components
- **Styling**: Tailwind CSS
- **State Management**: React hooks (useState)
- **API Communication**: Fetch API
- **Components**:
  - `UploadForm`: File upload, validation, submission
  - `FeedbackDisplay`: Score and metrics visualization
  - `Leaderboard`: Top 10 scores display

#### Backend (Node.js + TypeScript)
- **Framework**: Express.js
- **Database**: SQLite3 with sqlite package
- **File Handling**: Multer for multipart/form-data
- **Process Management**: Child process spawn for Python
- **Services**:
  - `ValidationService`: Input validation
  - `ScoringService`: Python subprocess orchestration
  - `DbService`: Database operations

#### Python Scorer
- **Language**: Python 3.11+
- **ML Libraries**: scikit-learn, pandas
- **AI Integration**: OpenAI/Anthropic SDK
- **Scoring Logic**:
  - Iris: Accuracy (50%) + F1 (50%)
  - Tagging: Exact match (60%) + F1 (40%)

#### Database Schema
```sql
CREATE TABLE submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  challenge_type TEXT NOT NULL,
  score REAL NOT NULL,
  feedback TEXT NOT NULL,
  file_data TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_score ON submissions(score DESC);
CREATE INDEX idx_username ON submissions(username);
```

### Data Flow

1. **Upload**: User uploads CSV/JSON through frontend
2. **Validation**: Backend validates file format and username
3. **Scoring**: Python subprocess calculates metrics
4. **AI Feedback**: LLM generates contextual feedback
5. **Storage**: Results stored in SQLite
6. **Display**: Score and feedback shown to user
7. **Leaderboard**: Top scores aggregated by username

### Technology Choices

| Layer | Technology | Reasoning |
|-------|-----------|-----------|
| Frontend | Next.js 14 | Modern React framework, excellent DX |
| Backend | Express + TS | Type safety, familiar ecosystem |
| Database | SQLite | Simple, no setup, sufficient for prototype |
| Scorer | Python | ML ecosystem, sklearn integration |
| Testing | Jest, Pytest, Playwright | Comprehensive coverage |
| CI/CD | GitHub Actions | Free, integrated with GitHub |

---

# RUNBOOK.md

## Local Development Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Git

### Quick Start (< 5 minutes)

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/challenge-scorer.git
cd challenge-scorer
```

2. **Install dependencies**

Backend:
```bash
cd backend
npm install
cd ..
```

Frontend:
```bash
cd frontend
npm install
cd ..
```

Python scorer:
```bash
cd scorer
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cd ..
```

3. **Configure environment variables**
```bash
# Copy example env file
cp .env.example .env

# Edit .env with your settings
# For development, you can use AI_MODE=fake
```

Example `.env`:
```
# AI Configuration
AI_MODE=fake  # or 'live' with API key
OPENAI_API_KEY=your_key_here  # Optional, for live mode
ANTHROPIC_API_KEY=your_key_here  # Alternative to OpenAI

# Database
DATABASE_PATH=./challenge_scorer.db

# Ports
BACKEND_PORT=3001
FRONTEND_PORT=3000
```

4. **Initialize database**
```bash
cd backend
npm run init-db
```

5. **Start services**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

### Sample Data

Sample files are provided in `sample_data/`:

**Iris Classification (CSV)**:
```csv
id,species
0,setosa
1,setosa
2,setosa
3,setosa
4,setosa
```

**Tagging Evaluation (JSON)**:
```json
[
  {"id": 1, "tags": ["technology", "AI"]},
  {"id": 2, "tags": ["sports", "football"]},
  {"id": 3, "tags": ["music", "rock"]}
]
```

### Running Tests

**Backend tests** (Jest):
```bash
cd backend
npm test
```

**Python tests** (pytest):
```bash
cd scorer
pytest
```

**E2E tests** (Playwright):
```bash
cd frontend
npx playwright install  # First time only
npm run test:e2e
```

**Run all tests**:
```bash
npm run test:all  # From root
```

### CI Pipeline

GitHub Actions automatically runs on push/PR:
- Linting (ESLint, Prettier)
- Unit tests (Jest, pytest)
- E2E tests (Playwright)
- Build validation

View workflow: `.github/workflows/ci.yml`

### Common Issues

**Issue**: Python module not found
**Solution**: Ensure virtual environment is activated and dependencies installed

**Issue**: Database locked
**Solution**: Stop all running instances, delete `challenge_scorer.db`, reinitialize

**Issue**: Port already in use
**Solution**: Change ports in `.env` or kill process using the port

**Issue**: AI feedback fails
**Solution**: Set `AI_MODE=fake` for fallback, or verify API key is correct

### Development Workflow

1. Make changes to code
2. Run relevant tests locally
3. Commit with descriptive message
4. Push to GitHub
5. CI runs automatically
6. Review test results

### Database Management

View submissions:
```bash
sqlite3 challenge_scorer.db "SELECT * FROM submissions;"
```

Reset database:
```bash
rm challenge_scorer.db
cd backend && npm run init-db
```

Export data:
```bash
sqlite3 challenge_scorer.db ".dump" > backup.sql
```

---

# DECISIONS.md

## Architectural Decisions

### 1. Technology Stack

**Decision**: Next.js + Node.js + Python stack
**Rationale**:
- Next.js provides modern React with excellent DX
- Node.js backend allows TypeScript throughout JavaScript codebase
- Python is ideal for ML/scoring logic (sklearn ecosystem)
- Separation allows independent scaling

**Trade-offs**:
- ✅ Type safety across frontend/backend
- ✅ Leverage best tool for each task
- ❌ Multiple runtimes to manage
- ❌ Inter-process communication overhead

**Alternative considered**: Full Python (FastAPI + Streamlit)
- Rejected due to less robust frontend capabilities

### 2. Database Choice

**Decision**: SQLite
**Rationale**:
- Zero configuration, perfect for prototype
- Sufficient performance for expected load
- File-based, easy backup/migration
- No separate server process

**Trade-offs**:
- ✅ Simplicity, minimal setup
- ✅ Sufficient for single-server deployment
- ❌ Not suitable for horizontal scaling
- ❌ Limited concurrent writes

**Alternative considered**: PostgreSQL
- Rejected as over-engineered for current scope
- Migration path exists if needed

### 3. AI Feedback Strategy

**Decision**: Configurable AI_MODE with fallback
**Rationale**:
- Live API provides best feedback quality
- Fallback ensures system works without API key
- Cost control for development/testing

**Trade-offs**:
- ✅ Flexible deployment options
- ✅ Reliable fallback
- ❌ Feedback quality varies by mode
- ❌ Additional complexity

**Alternative considered**: AI-only (no fallback)
- Rejected due to API costs and reliability concerns

### 4. Scoring Algorithm

**Decision**: Weighted combination of metrics
**Rationale**:
- Iris: 50% Accuracy + 50% F1 (balanced)
- Tagging: 60% Exact Match + 40% F1 (prioritize correctness)
- Transparent, reproducible scoring

**Trade-offs**:
- ✅ Simple to understand and debug
- ✅ Covers multiple aspects
- ❌ Fixed weights may not suit all use cases
- ❌ Doesn't account for difficulty

### 5. Leaderboard Design

**Decision**: Best score per username
**Rationale**:
- Encourages iterative improvement
- Prevents spam from single user
- Simple aggregation query

**Trade-offs**:
- ✅ Fair competition model
- ✅ Performant queries
- ❌ Doesn't show improvement history
- ❌ No penalty for multiple attempts

### 6. Testing Strategy

**Decision**: Multi-layer testing (Unit + E2E)
**Rationale**:
- Unit tests for business logic
- E2E for critical user flows
- CI automation ensures quality

**Trade-offs**:
- ✅ Good coverage with minimal tests
- ✅ Fast feedback loop
- ❌ Not exhaustive (acceptable for prototype)
- ❌ E2E tests can be flaky

### 7. File Storage

**Decision**: Store file data as TEXT in database
**Rationale**:
- Simple implementation
- Allows re-scoring if needed
- No separate file storage system

**Trade-offs**:
- ✅ Simplicity
- ✅ Atomic operations
- ❌ Database size grows quickly
- ❌ Not suitable for large files

**Alternative considered**: S3/Cloud storage
- Rejected as over-engineered for 5MB limit

## Next Steps & Improvements

### Immediate (Week 1-2)
1. **Add authentication**: User accounts, secure sessions
2. **Challenge management**: Support multiple challenges
3. **Enhanced validation**: More robust input checking
4. **Rate limiting**: Prevent abuse

### Short-term (Month 1-2)
1. **Real-time updates**: WebSocket for live leaderboard
2. **Submission history**: View past submissions
3. **Detailed analytics**: Performance trends, insights
4. **Email notifications**: Score updates, rankings

### Long-term (Month 3-6)
1. **Horizontal scaling**: Move to PostgreSQL, Redis cache
2. **Advanced AI**: Fine-tuned feedback models
3. **Competition features**: Time-based challenges, prizes
4. **Mobile app**: Native iOS/Android apps
5. **Social features**: Teams, sharing, discussions

### Technical Debt
1. **Error handling**: More granular error types
2. **Logging**: Structured logging (Winston/Pino)
3. **Monitoring**: APM integration (DataDog, New Relic)
4. **Security**: Input sanitization, SQL injection prevention
5. **Performance**: Query optimization, caching layer

### Scalability Considerations
- **Current**: Single server, ~100 concurrent users
- **Next phase**: Load balancer + multiple app servers
- **Future**: Microservices, message queues, CDN

---

# RUBRIC.md

## Evaluation Rubric

### AI Feedback Criteria

This document defines the rubric that AI feedback references when evaluating submissions.

### Total: 100 Points

#### 1. Correctness (50 points)

**Description**: Accuracy of predictions compared to ground truth

**Scoring**:
- **45-50 pts**: 95-100% accuracy, excellent F1 score
- **40-44 pts**: 90-94% accuracy, very good F1
- **35-39 pts**: 85-89% accuracy, good F1
- **30-34 pts**: 80-84% accuracy, decent F1
- **20-29 pts**: 70-79% accuracy, fair F1
- **0-19 pts**: <70% accuracy, poor F1

**Feedback points**:
- Classification accuracy for each class
- F1 score breakdown
- Confusion matrix insights (if applicable)
- Specific error patterns

#### 2. Coverage (30 points)

**Description**: Percentage of required samples predicted

**Scoring**:
- **28-30 pts**: 98-100% coverage (all or nearly all samples)
- **24-27 pts**: 95-97% coverage (few missing)
- **20-23 pts**: 90-94% coverage (some missing)
- **15-19 pts**: 80-89% coverage (many missing)
- **10-14 pts**: 70-79% coverage (significant gaps)
- **0-9 pts**: <70% coverage (incomplete)

**Feedback points**:
- Number of samples predicted vs required
- Impact of missing predictions
- Patterns in missing data

#### 3. Formatting (20 points)

**Description**: Adherence to required file format and structure

**Scoring**:
- **18-20 pts**: Perfect format, all requirements met
- **15-17 pts**: Minor formatting issues
- **10-14 pts**: Several formatting problems
- **5-9 pts**: Major formatting issues
- **0-4 pts**: Invalid format

**Feedback points**:
- File type correctness (CSV/JSON)
- Column/field names
- Data types
- Special character handling
- Encoding issues

### Challenge-Specific Criteria

#### Iris Classification

**Required format**:
```csv
id,species
0,setosa
1,versicolor
2,virginica
```

**Evaluation**:
- IDs must match ground truth (0-149)
- Species must be one of: setosa, versicolor, virginica
- No duplicates allowed
- All 150 samples should be predicted

**Metrics**:
- Accuracy: % of correct classifications
- F1 Score: Weighted average across classes
- Precision/Recall: Per-class performance

#### Tagging Evaluation

**Required format**:
```json
[
  {"id": 1, "tags": ["tag1", "tag2"]},
  {"id": 2, "tags": ["tag3"]}
]
```

**Evaluation**:
- IDs must match ground truth
- Tags must be exact match (order doesn't matter)
- No duplicate IDs
- All required documents should be tagged

**Metrics**:
- Exact Match: % with all tags correct
- F1 Score: Tag-level precision/recall

### Example Feedback Templates

**High Score (90+)**:
> "Excellent work! Your submission demonstrates strong performance with {accuracy}% accuracy. Correctness: Outstanding predictions with minimal errors. Coverage: Complete dataset coverage. Formatting: Perfect adherence to requirements. Your F1 score of {f1} indicates balanced precision and recall. Great job!"

**Medium Score (70-89)**:
> "Good effort! Your submission shows {accuracy}% accuracy. Correctness: Solid predictions but room for improvement in {weak_area}. Coverage: {coverage}% of samples covered - consider predicting all required samples. Formatting: Proper structure. Suggestions: Focus on {improvement_area} to boost your score."

**Low Score (<70)**:
> "Your submission needs improvement. Current accuracy: {accuracy}%. Correctness: Significant prediction errors, particularly in {error_pattern}. Coverage: Only {coverage}% coverage - many samples missing. Review the challenge requirements and ground truth patterns. Consider {specific_suggestion}."

### Weight Justification

**Why 50-30-20 split?**

1. **Correctness (50%)**: Primary goal is accurate predictions
2. **Coverage (30%)**: Must attempt all samples for fair comparison
3. **Formatting (20%)**: Basic requirement, but shouldn't dominate

This weighting ensures:
- Quality over quantity (but both matter)
- Properly formatted submissions required
- Balanced evaluation across dimensions

---

# AI_USAGE_LOG.md

## AI Usage Documentation

### Overview
This system uses AI for generating personalized feedback on challenge submissions. This log documents all AI integration points, prompts, and decision-making processes.

### AI Configuration

**Mode**: Configurable via `AI_MODE` environment variable
- `live`: Uses actual LLM API (OpenAI/Anthropic)
- `fake`: Uses rule-based fallback system

**Current Integration**: OpenAI GPT-3.5-turbo
**Alternative**: Anthropic Claude (configurable)

### Prompt Engineering

#### System Prompt
```
You are an expert evaluator providing concise feedback on ML submissions.
```

**Rationale**:
- Short and clear role definition
- Emphasizes expertise and conciseness
- Sets expectation for technical evaluation

#### User Prompt Template
```
Provide concise feedback (max 150 words) for this {challenge_type} challenge submission.

Score: {score}/100
Metrics: {metrics}
Coverage: {coverage}

Evaluate based on the rubric:
1. Correctness (50 pts): How accurate are the predictions?
2. Coverage (30 pts): Did they predict all required samples?
3. Formatting (20 pts): Is the submission properly formatted?

Provide specific, actionable feedback highlighting strengths and areas for improvement.
```

**Design choices**:
- Strict word limit for consistency
- Includes all relevant metrics
- References rubric explicitly
- Requests actionable feedback
- Asks for balanced (strengths + improvements)

### AI Response Processing

**Post-processing steps**:
1. Strip whitespace
2. Truncate to 150 words if exceeded
3. Validate non-empty response
4. Fallback to rule-based if parsing fails

### Fallback System Design

**When fallback activates**:
- No API key provided
- API request fails
- Response parsing error
- Rate limit exceeded

**Fallback logic**:
```python
def generate_fallback_feedback(challenge_type, score, metrics, coverage):
    feedback_parts = []
    
    # Overall assessment based on score thresholds
    if score >= 90: "Excellent work!"
    elif score >= 75: "Good job!"
    elif score >= 60: "Decent attempt"
    else: "Needs improvement"
    
    # Correctness evaluation
    if accuracy >= 0.9: "Outstanding accuracy"
    elif accuracy >= 0.75: "Good accuracy"
    else: "Low accuracy"
    
    # Coverage assessment
    if coverage >= 0.95: "Complete coverage"
    elif coverage >= 0.8: "Most samples covered"
    else: "Incomplete coverage"
    
    # Formatting confirmation
    "Proper format"
    
    # Suggestions based on score
    if score < 80: challenge-specific tips
    
    return ' '.join(feedback_parts)
```

**Rationale**:
- Deterministic and reliable
- Still provides value without AI
- Consistent with rubric
- Actionable suggestions

### Cost Analysis

**Live Mode (OpenAI GPT-3.5-turbo)**:
- Average prompt: ~150 tokens
- Average response: ~100 tokens
- Cost per submission: ~$0.0005
- Expected monthly cost (1000 submissions): ~$0.50

**Optimization strategies**:
- Cache common feedback patterns
- Batch API requests if possible
- Use cheaper models for simple cases
- Fall back to rules for edge cases

### Quality Evaluation

**Feedback quality metrics**:
1. **Relevance**: Does it address the submission?
2. **Actionability**: Can user improve based on it?
3. **Accuracy**: Are the assessments correct?
4. **Tone**: Is it encouraging yet honest?

**Example high-quality feedback**:
> "Excellent submission! Your 94% accuracy demonstrates strong classification skills. The F1 score of 0.92 shows balanced precision-recall. Coverage is complete at 100%. Minor room for improvement: your model struggled slightly with virginica-versicolor boundaries. Consider feature engineering around petal dimensions. Overall outstanding work!"

**Example needs improvement**:
> "Score: 85. Good accuracy. Some errors. Try harder."

**What makes good feedback**:
- ✅ Specific numbers referenced
- ✅ Identifies strengths AND weaknesses
- ✅ Provides concrete suggestions
- ✅ Encouraging tone
- ✅ Within word limit

### Prompt Iteration History

**v1.0** (Initial):
```
Score this submission: {score}
Metrics: {metrics}
Give feedback.
```
**Issue**: Too vague, inconsistent length

**v1.1** (Improved):
```
Evaluate this {type} submission with score {score} and metrics {metrics}.
Provide feedback under 150 words covering correctness, coverage, and formatting.
```
**Issue**: Lacked rubric context

**v2.0** (Current):
```
[Full template as shown above]
```
**Improvements**: Added rubric, structured prompts, specific guidance

### Future AI Enhancements

**Short-term**:
1. Fine-tune on historical submissions
2. Add confidence scores to feedback
3. Personalize based on user history

**Long-term**:
1. Multi-model ensemble for better feedback
2. Generate improvement suggestions automatically
3. Adaptive difficulty based on performance

### Ethical Considerations

**Bias mitigation**:
- Feedback based purely on metrics
- No personal information used
- Consistent evaluation criteria
- Regular audits of feedback quality

**Transparency**:
- Users know AI generates feedback
- Fallback system documented
- Rubric publicly available
- Appeal process for disputes

### API Key Management

**Security**:
- Keys stored in environment variables
- Never committed to version control
- Rotated regularly
- Scoped to minimum required permissions

**Example .env**:
```
AI_MODE=live
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

### Monitoring & Logging

**Logged for each AI call**:
- Timestamp
- Mode (live/fallback)
- Input metrics
- Generated feedback
- Response time
- Any errors

**Sample log entry**:
```json
{
  "timestamp": "2025-10-16T10:30:00Z",
  "mode": "live",
  "challenge_type": "iris",
  "input_metrics": {
    "score": 87.5,
    "accuracy": 0.875,
    "f1_score": 0.863,
    "coverage": 1.0
  },
  "feedback_length": 142,
  "response_time_ms": 1250,
  "model": "gpt-3.5-turbo",
  "error": null
}
```

### Testing AI Integration

**Unit tests**:
- Mock API responses
- Test fallback triggers
- Verify word count limits
- Validate feedback structure

**Integration tests**:
- End-to-end with real API (CI only)
- Rate limit handling
- Error recovery
- Timeout handling

**Quality tests**:
- Manual review of sample feedback
- User satisfaction surveys
- A/B testing different prompts

### Conclusion

The AI feedback system provides valuable, personalized guidance while maintaining reliability through fallback mechanisms. The configurable approach allows development without API costs while enabling production-quality feedback when needed.