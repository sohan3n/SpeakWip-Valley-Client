export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface StoryVocab {
  word: string;
  banglaMeaning: string;
}

export interface StoryQuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface StoryItem {
  _id: string;
  title: string;
  topic: string;
  level: CefrLevel;
  paragraphs: string[];
  vocabulary: StoryVocab[];
  quiz: StoryQuizQuestion[];
  bestScore: number | null;
  attempts: number;
  createdAt: string;
}

export interface QuizGradeResult {
  score: number;
  correctCount: number;
  total: number;
  bestScore: number;
  results: {
    questionIndex: number;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[];
}