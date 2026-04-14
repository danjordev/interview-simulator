export type QuestionCategory = 'behavioral' | 'case' | 'situational';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type AnswerMode = 'freeform' | 'multiple-choice';

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  behavioral: 'Behavioral',
  case: 'Case / Open-ended',
  situational: 'Situational Judgment',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export interface Question {
  id: string;
  text: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  multipleChoiceOptions: [string, string, string, string];
  multipleChoiceCorrectIndex: number;
}

export interface SessionConfig {
  category: QuestionCategory;
  difficulty: Difficulty;
  jobDescription: string;
  questionCount: number;
}

export interface AnswerRecord {
  questionId: string;
  answerMode: AnswerMode;
  answerText: string;
  selectedOptionIndex?: number;
  feedbackResult?: FeedbackResult;
}

export interface SessionState {
  config: SessionConfig;
  questions: Question[];
  currentIndex: number;
  answers: AnswerRecord[];
}

export interface FeedbackResult {
  strengths: string[];
  improvements: string[];
  starEvaluation: StarEvaluation | null;
  score: number;
  summary: string;
}

export interface StarEvaluation {
  situation: string;
  task: string;
  action: string;
  result: string;
  missing: string[];
}

export interface GenerateQuestionsRequest {
  category: QuestionCategory;
  difficulty: Difficulty;
  jobDescription?: string;
  count?: number;
}

export interface AnalyzeAnswerRequest {
  question: Question;
  answer: string;
  answerMode: AnswerMode;
  questionType: QuestionCategory;
}
