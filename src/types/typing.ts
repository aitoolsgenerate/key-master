export type AppSection =
  | 'home'
  | 'practice'
  | 'test'
  | 'games'
  | 'progress'
  | 'settings';

export type ThemeMode = 'light' | 'dark';
export type FontScale = 'standard' | 'large' | 'xl';

export interface UserSettings {
  voiceEnabled: boolean;
  blindUserMode: boolean;
  voiceURI: string;
  speechRate: number; // 0.5 to 2.0
  speechVolume: number; // 0 to 1.0
  soundEffectsEnabled: boolean;
  theme: ThemeMode;
  highContrast: boolean;
  fontSize: FontScale;
  customShortcutsEnabled: boolean;
  defaultTestDurationSec: number;
  testWordVoiceDefault: boolean;
  testSpeakMistakes: boolean;
}

export interface LessonExercise {
  id: string;
  title: string;
  instruction: string;
  focusKeys: string[];
  mode: 'keys' | 'words' | 'sentences' | 'paragraph';
  promptText: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  exercises: LessonExercise[];
}

export interface LessonRecord {
  lessonId: string;
  completedExercises: string[];
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
  lastPracticedAt: string;
}

export interface TestResultRecord {
  id: string;
  date: string;
  sourceLabel: string;
  durationSec: number;
  timeTakenSec: number;
  wpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalWords: number;
  rating: string;
}

export interface CustomParagraph {
  id: string;
  title: string;
  text: string;
  createdAt: string;
}

export type GameId =
  | 'falling-letters'
  | 'falling-words'
  | 'word-challenge'
  | 'speed-typing'
  | 'letter-hunter'
  | 'sentence-challenge'
  | 'number-master'
  | 'blind-typing';

export interface SpeedLeaderboardEntry {
  id: string;
  date: string;
  wpm: number;
  accuracy: number;
  wordsCompleted: number;
}

export interface DailyPracticeEntry {
  date: string; // YYYY-MM-DD
  seconds: number;
  sessions: number;
  bestWpm: number;
}

export interface UserProgress {
  totalPracticeSeconds: number;
  completedLessonIds: string[];
  lessonStats: Record<string, LessonRecord>;
  testHistory: TestResultRecord[];
  bestWpm: number;
  averageWpm: number;
  bestAccuracy: number;
  totalTests: number;
  gamesPlayed: number;
  gameHighScores: Record<GameId, number>;
  speedLeaderboard: SpeedLeaderboardEntry[];
  dailyPractice: Record<string, DailyPracticeEntry>;
  savedParagraphs: CustomParagraph[];
}

export type TestTemplateCategory =
  | 'Beginner English'
  | 'Intermediate English'
  | 'Advanced English'
  | 'Educational'
  | 'Business'
  | 'General Knowledge'
  | 'Random Words'
  | 'Random Sentences'
  | 'Numbers & Symbols';

export interface TestTemplate {
  id: string;
  category: TestTemplateCategory;
  title: string;
  text: string;
}
