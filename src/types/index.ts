// src/types/index.ts

export type UserRole = 'STUDENT' | 'TEACHER' | 'CENTER_ADMIN' | 'SYSTEM_ADMIN';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
}

export interface VocabItem {
  id: string;
  word: string;
  definition: string;
  partOfSpeech: string;
  exampleSentence: string;
  ipa: string; // Pronunciation key
  bandDifficulty: number; // e.g., 6.0, 7.5, 9.0
  collocations: string[]; // Associated collocations
  box: number; // Leitner system Leitner box (1-5)
  nextReviewDate: Date;
  synonyms?: string[];
  antonyms?: string[];
  wordFamily?: string[];
  category?: string;
  isFavorite?: boolean;
  reviewCount?: number;
}

export interface VocabProgress {
  id: string;
  userId: string;
  wordId: string;
  box: number; // 1 to 5
  status: 'NEW' | 'LEARNING' | 'REVIEW' | 'MASTERED';
  nextReviewDate: Date;
  reviewCount: number;
}

export interface GrammarQuestion {
  id: string;
  type: 'MCQ' | 'FILL_IN_BLANK' | 'ERROR_IDENTIFICATION';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface GrammarItem {
  id: string;
  topic: string;
  ruleSummary: string;
  detailedExplanation: string;
  formula: string;
  ieltsExample: string;
  commonErrors: string[];
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  examples: { correct: string; incorrect: string; explanation: string }[];
  practiceQuestions?: GrammarQuestion[];
}

export interface GrammarProgress {
  id: string; // userId + '_' + topicId
  userId: string;
  topicId: string;
  viewed: boolean;
  completedAt?: Date;
}

export interface GrammarPracticeLog {
  id: string;
  userId: string;
  topicId: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  createdAt: Date;
}


export interface CollocationItem {
  id: string;
  phrase: string;
  meaning: string;
  contextExample: string;
  synonyms: string[];
  usageCategory: string; // e.g., "Academic Writing", "Workplace Speech"
}

export interface QuestionOption {
  value: string;
  label: string;
}

export type QuestionType = 
  | 'MULTIPLE_CHOICE' 
  | 'FILL_IN_BLANKS' 
  | 'MATCHING_HEADINGS' 
  | 'TRUE_FALSE_NOT_GIVEN' 
  | 'MAP_LABELLING';

export interface Question {
  id: string;
  questionNumber: number;
  questionType: QuestionType;
  prompt: string;
  options?: string[]; // Options list (e.g. A, B, C, D)
  correctAnswer: string;
  explanation?: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  passageText: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedBand: number; // e.g. 5.5, 7.0, 8.5
  questions: Question[];
}

export interface ListeningLesson {
  id: string;
  title: string;
  audioUrl: string; // Local sound clip or URL
  transcript: string;
  sectionNumber: 1 | 2 | 3 | 4; // IELTS Listening sections
  questions: Question[];
}

export interface WritingTopic {
  id: string;
  title: string;
  taskNumber: 1 | 2; // IELTS Academic Task 1 or 2
  promptText: string;
  diagramUrl?: string; // For Task 1 graphs/charts
  modelAnswer?: string;
  minimumWords: number; // 150 or 250
}

export interface SpeakingTopic {
  id: string;
  title: string;
  partNumber: 1 | 2 | 3; // IELTS Speaking Part 1, 2, or 3
  cueQuestions?: string[]; // Sub-prompts for Part 2 cue cards
  sampleSpeechTranscript?: string;
}

export interface SubmissionAnswer {
  questionId: string;
  userResponse: string;
  isCorrect?: boolean;
}

export interface WritingTaskSubmission {
  taskNumber: 1 | 2;
  studentResponse: string;
  wordCount: number;
  aiFeedback?: {
    overallScore: number;
    grammarScore: number;
    vocabularyScore: number;
    coherenceScore: number;
    taskAchievementScore: number;
    feedbackText: string;
    suggestedEdits: { original: string; replacement: string; reason: string }[];
  };
  teacherFeedback?: string;
}

export interface SpeakingPartSubmission {
  partNumber: 1 | 2 | 3;
  audioBlob?: Blob; // Local blob stored in IndexedDB
  audioDuration?: number; // duration in seconds
  aiFeedback?: {
    overallScore: number;
    pronunciationScore: number;
    fluencyScore: number;
    vocabularyScore: number;
    grammarScore: number;
    feedbackText: string;
    transcript: string;
  };
}

export interface TestSubmission {
  id: string;
  userId: string;
  testType: 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING' | 'FULL_MOCK';
  status: 'DRAFT' | 'COMPLETED';
  answers: SubmissionAnswer[];
  writingSubmissions: WritingTaskSubmission[];
  speakingSubmissions: SpeakingPartSubmission[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivityLog {
  id: string;
  userId: string;
  actionText: string;
  type: 'PRACTICE' | 'VOCAB' | 'GRAMMAR';
  createdAt: Date;
}

export interface UserGoal {
  id: string;
  userId: string;
  targetMinutes: number;
  completedMinutes: number;
  streakCount: number;
  lastCompletedDate?: Date;
}

export interface WritingDraft {
  id: string;
  userId: string;
  topicId: string;
  taskNumber: 1 | 2;
  title: string;
  draftText: string;
  wordCount: number;
  updatedAt: Date;
}


export interface FavoriteWord {
  id: string;
  userId: string;
  wordId: string;
  createdAt: Date;
}

export interface ReviewItem {
  id: string;
  userId: string;
  wordId: string;
  dueDate: Date;
}

export interface VocabQuizQuestion {
  id: string;
  type: 'MCQ' | 'MATCH' | 'FILL_IN_BLANK';
  prompt: string;
  options?: string[]; // MCQs options
  correctAnswer: string;
  explanation?: string;
  wordId: string;
}


