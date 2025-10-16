export interface Submission {
  id?: number;
  username: string;
  challenge_type: 'iris' | 'tagging';
  score: number;
  feedback: string;
  file_data: string;
  created_at?: string;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  created_at: string;
}

export interface ScoringResult {
  score: number;
  feedback: string;
  metrics: {
    accuracy?: number;
    f1_score?: number;
    precision?: number;
    recall?: number;
  };
}