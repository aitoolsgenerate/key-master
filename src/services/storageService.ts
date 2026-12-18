import {
  CustomParagraph,
  GameId,
  SpeedLeaderboardEntry,
  TestResultRecord,
  UserProgress,
  UserSettings,
} from '../types/typing';

const SETTINGS_KEY = 'keymaster_settings_v1';
const PROGRESS_KEY = 'keymaster_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  voiceEnabled: true,
  blindUserMode: false,
  voiceURI: '',
  speechRate: 1.0,
  speechVolume: 1.0,
  soundEffectsEnabled: true,
  theme: 'light',
  highContrast: false,
  fontSize: 'standard',
  customShortcutsEnabled: true,
  defaultTestDurationSec: 60,
  testWordVoiceDefault: true,
  testSpeakMistakes: true,
};

export const DEFAULT_PROGRESS: UserProgress = {
  totalPracticeSeconds: 0,
  completedLessonIds: [],
  lessonStats: {},
  testHistory: [],
  bestWpm: 0,
  averageWpm: 0,
  bestAccuracy: 0,
  totalTests: 0,
  gamesPlayed: 0,
  gameHighScores: {
    'falling-letters': 0,
    'falling-words': 0,
    'word-challenge': 0,
    'speed-typing': 0,
    'letter-hunter': 0,
    'sentence-challenge': 0,
    'number-master': 0,
    'blind-typing': 0,
  },
  speedLeaderboard: [],
  dailyPractice: {},
  savedParagraphs: [],
};

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...structuredClone(DEFAULT_PROGRESS),
      ...parsed,
      gameHighScores: {
        ...DEFAULT_PROGRESS.gameHighScores,
        ...(parsed.gameHighScores || {}),
      },
      lessonStats: parsed.lessonStats || {},
      testHistory: parsed.testHistory || [],
      speedLeaderboard: parsed.speedLeaderboard || [],
      dailyPractice: parsed.dailyPractice || {},
      savedParagraphs: parsed.savedParagraphs || [],
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProgressStorage(): UserProgress {
  const fresh = structuredClone(DEFAULT_PROGRESS);
  saveProgress(fresh);
  return fresh;
}

export function recordPracticeActivity(
  current: UserProgress,
  payload: {
    lessonId: string;
    exerciseId: string;
    totalExercisesInLesson: number;
    wpm: number;
    accuracy: number;
    durationSec: number;
  }
): UserProgress {
  const next = structuredClone(current);
  const today = getTodayKey();
  const safeSec = Math.max(1, Math.round(payload.durationSec));

  next.totalPracticeSeconds += safeSec;
  if (payload.wpm > next.bestWpm) next.bestWpm = payload.wpm;
  if (payload.accuracy > next.bestAccuracy) next.bestAccuracy = payload.accuracy;

  const existingLesson = next.lessonStats[payload.lessonId] || {
    lessonId: payload.lessonId,
    completedExercises: [],
    bestWpm: 0,
    bestAccuracy: 0,
    attempts: 0,
    lastPracticedAt: new Date().toISOString(),
  };

  if (!existingLesson.completedExercises.includes(payload.exerciseId)) {
    existingLesson.completedExercises.push(payload.exerciseId);
  }
  existingLesson.bestWpm = Math.max(existingLesson.bestWpm, payload.wpm);
  existingLesson.bestAccuracy = Math.max(existingLesson.bestAccuracy, payload.accuracy);
  existingLesson.attempts += 1;
  existingLesson.lastPracticedAt = new Date().toISOString();
  next.lessonStats[payload.lessonId] = existingLesson;

  if (
    existingLesson.completedExercises.length >= payload.totalExercisesInLesson &&
    !next.completedLessonIds.includes(payload.lessonId)
  ) {
    next.completedLessonIds.push(payload.lessonId);
  }

  const dayEntry = next.dailyPractice[today] || {
    date: today,
    seconds: 0,
    sessions: 0,
    bestWpm: 0,
  };
  dayEntry.seconds += safeSec;
  dayEntry.sessions += 1;
  dayEntry.bestWpm = Math.max(dayEntry.bestWpm, payload.wpm);
  next.dailyPractice[today] = dayEntry;

  saveProgress(next);
  return next;
}

export function recordTestResult(
  current: UserProgress,
  result: TestResultRecord
): UserProgress {
  const next = structuredClone(current);
  const today = getTodayKey();

  next.testHistory = [result, ...next.testHistory].slice(0, 100);
  next.totalTests += 1;
  next.totalPracticeSeconds += Math.max(1, Math.round(result.timeTakenSec));
  next.bestWpm = Math.max(next.bestWpm, result.wpm);
  next.bestAccuracy = Math.max(next.bestAccuracy, result.accuracy);

  const totalWpmSum = next.testHistory.reduce((sum, item) => sum + item.wpm, 0);
  next.averageWpm =
    next.testHistory.length > 0 ? Math.round(totalWpmSum / next.testHistory.length) : 0;

  const dayEntry = next.dailyPractice[today] || {
    date: today,
    seconds: 0,
    sessions: 0,
    bestWpm: 0,
  };
  dayEntry.seconds += Math.max(1, Math.round(result.timeTakenSec));
  dayEntry.sessions += 1;
  dayEntry.bestWpm = Math.max(dayEntry.bestWpm, result.wpm);
  next.dailyPractice[today] = dayEntry;

  saveProgress(next);
  return next;
}

export function recordGameScore(
  current: UserProgress,
  gameId: GameId,
  score: number,
  durationSec = 30,
  speedEntry?: SpeedLeaderboardEntry
): UserProgress {
  const next = structuredClone(current);
  const today = getTodayKey();

  next.gamesPlayed += 1;
  next.totalPracticeSeconds += Math.max(1, Math.round(durationSec));
  next.gameHighScores[gameId] = Math.max(next.gameHighScores[gameId] || 0, score);

  if (speedEntry) {
    next.speedLeaderboard = [speedEntry, ...next.speedLeaderboard]
      .sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy)
      .slice(0, 15);
    next.bestWpm = Math.max(next.bestWpm, speedEntry.wpm);
    next.bestAccuracy = Math.max(next.bestAccuracy, speedEntry.accuracy);
  }

  const dayEntry = next.dailyPractice[today] || {
    date: today,
    seconds: 0,
    sessions: 0,
    bestWpm: 0,
  };
  dayEntry.seconds += Math.max(1, Math.round(durationSec));
  dayEntry.sessions += 1;
  if (speedEntry) {
    dayEntry.bestWpm = Math.max(dayEntry.bestWpm, speedEntry.wpm);
  }
  next.dailyPractice[today] = dayEntry;

  saveProgress(next);
  return next;
}

export function saveCustomParagraphToStorage(
  current: UserProgress,
  paragraph: CustomParagraph
): UserProgress {
  const next = structuredClone(current);
  next.savedParagraphs = [paragraph, ...next.savedParagraphs.filter((p) => p.id !== paragraph.id)];
  saveProgress(next);
  return next;
}

export function deleteCustomParagraphFromStorage(
  current: UserProgress,
  id: string
): UserProgress {
  const next = structuredClone(current);
  next.savedParagraphs = next.savedParagraphs.filter((p) => p.id !== id);
  saveProgress(next);
  return next;
}
