// Type definitions for Mandarin Practice application

export interface User {
  id?: string;
  email: string;
  name: string;
  created?: Date;
}

export interface PracticeWord {
  chinese: string;
  pinyin: string;
  english: string;
  tone: number[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  category?: string;
}

export interface UserProgress {
  xp: number;
  lessonsComplete: number;
  streak: number;
  weeklyHours: number;
  lastActivity?: Date;
  currentLevel?: number;
}

export interface PronunciationScore {
  overallScore: number;
  toneAccuracy: number[];
  speedRating: number;
  clarityScore: number;
  feedback: string;
  improvements: string[];
}

export interface PracticeSession {
  id: string;
  userId: string;
  wordId: string;
  score: number;
  attempts: number;
  completed: boolean;
  startTime: Date;
  endTime?: Date;
}

export interface TTSRequest {
  text: string;
  voice?: string;
  language?: string;
}

export interface TTSResponse {
  success: boolean;
  audioUrl?: string;
  error?: string;
  provider?: 'google' | 'elevenlabs' | 'azure';
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: {
    timestamp: string;
    version: string;
  };
}