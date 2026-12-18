export interface TypingMetrics {
  wpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalTypedChars: number;
  correctWords: number;
  totalTargetWords: number;
  progressPercent: number;
}

export function calculateTypingMetrics(
  targetText: string,
  typedText: string,
  elapsedSeconds: number
): TypingMetrics {
  const safeTarget = targetText || '';
  const safeTyped = typedText || '';

  let correctChars = 0;
  let incorrectChars = 0;

  for (let i = 0; i < safeTyped.length; i++) {
    if (i < safeTarget.length && safeTyped[i] === safeTarget[i]) {
      correctChars++;
    } else {
      incorrectChars++;
    }
  }

  const totalTypedChars = safeTyped.length;
  const accuracy =
    totalTypedChars === 0
      ? 100
      : Math.round((correctChars / totalTypedChars) * 100);

  // Word-level accuracy for WPM = Correctly typed words divided by elapsed minutes
  const targetWords = safeTarget.trim().split(/\s+/).filter(Boolean);
  const typedWords = safeTyped.trimEnd().split(/\s+/).filter(Boolean);

  let correctWords = 0;
  for (let i = 0; i < typedWords.length && i < targetWords.length; i++) {
    // A word counts as completed correctly if it matches target and either user moved past it with space or it's the final word
    const isLastWord = i === targetWords.length - 1 && safeTyped.length >= safeTarget.length;
    const isFinishedWord = i < typedWords.length - 1 || safeTyped.endsWith(' ') || isLastWord;
    if (isFinishedWord && typedWords[i] === targetWords[i]) {
      correctWords++;
    }
  }

  const elapsedMinutes = Math.max(elapsedSeconds, 1) / 60;
  const wpm = totalTypedChars === 0 ? 0 : Math.round(correctWords / elapsedMinutes);
  const cpm = totalTypedChars === 0 ? 0 : Math.round(correctChars / elapsedMinutes);

  const progressPercent =
    safeTarget.length === 0
      ? 0
      : Math.min(100, Math.round((Math.min(safeTyped.length, safeTarget.length) / safeTarget.length) * 100));

  return {
    wpm,
    cpm,
    accuracy,
    correctChars,
    incorrectChars,
    totalTypedChars,
    correctWords,
    totalTargetWords: targetWords.length,
    progressPercent,
  };
}

export function getPerformanceRating(wpm: number, accuracy: number): string {
  if (accuracy < 75) return 'Needs Accuracy Focus';
  if (wpm >= 75 && accuracy >= 96) return 'Master Typist';
  if (wpm >= 55 && accuracy >= 93) return 'Advanced';
  if (wpm >= 38 && accuracy >= 88) return 'Proficient';
  if (wpm >= 22) return 'Developing';
  return 'Beginner';
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatHumanDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}
