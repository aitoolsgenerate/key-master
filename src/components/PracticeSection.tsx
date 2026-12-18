import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Play,
  RotateCcw,
  ArrowRight,
  Volume2,
  BookOpen,
  Ear,
} from 'lucide-react';
import { PRACTICE_LESSONS } from '../data/lessons';
import { Lesson, UserProgress, UserSettings } from '../types/typing';
import {
  SpeechAvailability,
  formatCharForSpeech,
  speechService,
} from '../services/speechService';
import { soundService } from '../services/soundService';
import { calculateTypingMetrics } from '../utils/typingMetrics';
import { KeyboardVisualizer } from './KeyboardVisualizer';
import { VoiceControlBar } from './VoiceControlBar';

interface PracticeSectionProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  progress: UserProgress;
  speechAvailability: SpeechAvailability;
  onRecordPractice: (payload: {
    lessonId: string;
    exerciseId: string;
    totalExercisesInLesson: number;
    wpm: number;
    accuracy: number;
    durationSec: number;
  }) => void;
  initialLessonId?: string;
}

export const PracticeSection: React.FC<PracticeSectionProps> = ({
  settings,
  onUpdateSettings,
  progress,
  speechAvailability,
  onRecordPractice,
  initialLessonId,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLessonId || PRACTICE_LESSONS[0].id
  );
  const [exerciseIndex, setExerciseIndex] = useState<number>(0);
  const [localVoiceEnabled, setLocalVoiceEnabled] = useState<boolean>(
    settings.voiceEnabled || settings.blindUserMode
  );
  const [audioFirstMode, setAudioFirstMode] = useState<boolean>(
    settings.blindUserMode
  );

  // Typing exercise state
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [mistakesOnCurrent, setMistakesOnCurrent] = useState<boolean>(false);
  const [lastPressedKey, setLastPressedKey] = useState<string | null>(null);
  const [lastKeyCorrect, setLastKeyCorrect] = useState<boolean | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string>(
    'Click Start Exercise or type the highlighted key to begin.'
  );
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [recordedCurrent, setRecordedCurrent] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const lesson: Lesson = useMemo(
    () =>
      PRACTICE_LESSONS.find((l) => l.id === selectedLessonId) ||
      PRACTICE_LESSONS[0],
    [selectedLessonId]
  );

  const exercise = lesson.exercises[exerciseIndex] || lesson.exercises[0];
  const promptText = exercise.promptText;
  const targetChar = !isCompleted ? promptText[cursorIndex] ?? null : null;

  // Sync when global voice or blind user mode changes
  useEffect(() => {
    if (settings.blindUserMode) {
      setLocalVoiceEnabled(true);
      setAudioFirstMode(true);
    }
  }, [settings.blindUserMode]);

  // Live timer while exercise is active
  useEffect(() => {
    if (!startedAt || isCompleted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
    }, 500);
    return () => window.clearInterval(timer);
  }, [startedAt, isCompleted]);

  const speakText = (text: string) => {
    if (!localVoiceEnabled) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const getCurrentWord = (idx: number): string => {
    if (idx >= promptText.length) return '';
    let start = idx;
    while (start > 0 && promptText[start - 1] !== ' ') {
      start--;
    }
    let end = idx;
    while (end < promptText.length && promptText[end] !== ' ') {
      end++;
    }
    return promptText.slice(start, end).trim() || 'Space';
  };

  const resetExerciseState = (speakPrompt = false) => {
    speechService.cancel();
    setCursorIndex(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setMistakesOnCurrent(false);
    setLastPressedKey(null);
    setLastKeyCorrect(null);
    setStartedAt(null);
    setElapsedSeconds(0);
    setIsCompleted(false);
    setRecordedCurrent(false);
    const firstChar = promptText[0];
    const spokenFirst = formatCharForSpeech(firstChar);
    setFeedbackMessage(`Ready. Type ${spokenFirst}.`);
    if (speakPrompt && localVoiceEnabled && firstChar) {
      speakText(`Lesson ${lesson.number}: ${exercise.title}. Type ${spokenFirst}`);
    }
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  useEffect(() => {
    resetExerciseState(settings.blindUserMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLessonId, exerciseIndex]);

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setExerciseIndex(0);
  };

  const handleRepeatInstruction = () => {
    const ch = targetChar ? `Current character: ${formatCharForSpeech(targetChar)}.` : '';
    speakText(`${lesson.title}. ${exercise.instruction} ${ch}`);
  };

  const handleReadCurrentLetter = () => {
    if (!targetChar) {
      speakText('Exercise completed.');
      return;
    }
    speakText(`Type ${formatCharForSpeech(targetChar)}`);
  };

  const handleReadCurrentWord = () => {
    if (isCompleted) {
      speakText('Exercise completed.');
      return;
    }
    const word = getCurrentWord(cursorIndex);
    speakText(`Current word: ${word}`);
  };

  const handleExerciseComplete = (finalCorrect: number, finalTotal: number) => {
    const finalElapsed = startedAt
      ? Math.max(1, Math.round((Date.now() - startedAt) / 1000))
      : 1;
    setElapsedSeconds(finalElapsed);
    setIsCompleted(true);
    soundService.playComplete(settings.soundEffectsEnabled);

    const typedMock = promptText;
    const metrics = calculateTypingMetrics(promptText, typedMock, finalElapsed);
    const accuracy =
      finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 100;

    if (!recordedCurrent) {
      setRecordedCurrent(true);
      onRecordPractice({
        lessonId: lesson.id,
        exerciseId: exercise.id,
        totalExercisesInLesson: lesson.exercises.length,
        wpm: metrics.wpm,
        accuracy,
        durationSec: finalElapsed,
      });
    }

    const summary = `Exercise complete! Speed ${metrics.wpm} words per minute. Accuracy ${accuracy} percent.`;
    setFeedbackMessage(summary);
    speakText(summary);
  };

  const handleTypingKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isCompleted) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    // Ignore modifier-only or navigation keys
    if (
      e.key === 'Shift' ||
      e.key === 'Control' ||
      e.key === 'Alt' ||
      e.key === 'Meta' ||
      e.key === 'CapsLock' ||
      e.key === 'Tab' ||
      e.key === 'Escape' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown'
    ) {
      return;
    }

    e.preventDefault();

    if (e.key === 'Backspace') {
      return;
    }

    if (e.key.length !== 1) return;

    if (!startedAt) {
      setStartedAt(Date.now());
    }

    const expected = promptText[cursorIndex];
    const nextTotal = totalKeystrokes + 1;
    setTotalKeystrokes(nextTotal);
    setLastPressedKey(e.key);

    if (e.key === expected) {
      const nextCorrect = correctKeystrokes + 1;
      setCorrectKeystrokes(nextCorrect);
      setLastKeyCorrect(true);
      setMistakesOnCurrent(false);
      soundService.playCorrect(settings.soundEffectsEnabled);

      const nextIndex = cursorIndex + 1;
      setCursorIndex(nextIndex);

      if (nextIndex >= promptText.length) {
        handleExerciseComplete(nextCorrect, nextTotal);
      } else {
        const nextChar = promptText[nextIndex];
        const nextSpoken = formatCharForSpeech(nextChar);

        // If user just finished a word cleanly (typed space), optionally speak the upcoming word in word/sentence mode
        if (expected === ' ' && exercise.mode !== 'keys') {
          const nextWord = getCurrentWord(nextIndex);
          const msg = `Correct. Next word: ${nextWord}. Type ${nextSpoken}.`;
          setFeedbackMessage(msg);
          speakText(`Correct. ${nextWord}. Type ${nextSpoken}`);
        } else {
          const msg = `Correct. Type ${nextSpoken}.`;
          setFeedbackMessage(msg);
          speakText(msg);
        }
      }
    } else {
      setLastKeyCorrect(false);
      setMistakesOnCurrent(true);
      soundService.playError(settings.soundEffectsEnabled);

      const pressedSpoken = formatCharForSpeech(e.key);
      const expectedSpoken = formatCharForSpeech(expected);
      const msg = `Incorrect, typed ${pressedSpoken}. Expected ${expectedSpoken}.`;
      setFeedbackMessage(msg);
      speakText(msg);
    }
  };

  const progressPercent = Math.round((cursorIndex / promptText.length) * 100);
  const accuracyPercent =
    totalKeystrokes === 0
      ? 100
      : Math.round((correctKeystrokes / totalKeystrokes) * 100);

  const liveWpm = useMemo(() => {
    if (!startedAt || cursorIndex === 0) return 0;
    const partialTyped = promptText.slice(0, cursorIndex);
    return calculateTypingMetrics(
      promptText,
      partialTyped,
      Math.max(1, elapsedSeconds)
    ).wpm;
  }, [startedAt, cursorIndex, promptText, elapsedSeconds]);

  const currentLessonIndex = PRACTICE_LESSONS.findIndex((l) => l.id === lesson.id);
  const hasNextExercise = exerciseIndex < lesson.exercises.length - 1;
  const hasNextLesson = currentLessonIndex < PRACTICE_LESSONS.length - 1;

  const handleNextStep = () => {
    if (hasNextExercise) {
      setExerciseIndex((prev) => prev + 1);
    } else if (hasNextLesson) {
      setSelectedLessonId(PRACTICE_LESSONS[currentLessonIndex + 1].id);
      setExerciseIndex(0);
    }
  };

  return (
    <section aria-labelledby="practice-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            id="practice-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
          >
            Typing Practice Curriculum
          </h1>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            10 structured lessons from Home Row foundations to full-keyboard fluency with voice guidance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAudioFirstMode((prev) => !prev)}
          aria-pressed={audioFirstMode}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            audioFirstMode
              ? 'bg-purple-700 border-purple-700 text-white hover:bg-purple-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Ear className="w-4 h-4" aria-hidden="true" />
          <span>{audioFirstMode ? 'Audio-First Mode: ON' : 'Audio-First Mode: OFF'}</span>
        </button>
      </div>

      {/* Independent Practice Voice Controls */}
      <VoiceControlBar
        voiceEnabled={localVoiceEnabled}
        onToggleVoice={() => {
          const next = !localVoiceEnabled;
          setLocalVoiceEnabled(next);
          if (!next) speechService.cancel();
        }}
        speechRate={settings.speechRate}
        onChangeRate={(rate) => onUpdateSettings({ speechRate: rate })}
        voiceURI={settings.voiceURI}
        onChangeVoiceURI={(uri) => onUpdateSettings({ voiceURI: uri })}
        availability={speechAvailability}
        onRepeat={handleRepeatInstruction}
        repeatLabel="Repeat Instruction"
        onStopSpeech={() => speechService.cancel()}
        extraActions={
          <>
            <button
              type="button"
              onClick={handleReadCurrentLetter}
              disabled={!localVoiceEnabled || !speechAvailability.hasVoices}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Read Letter</span>
            </button>
            <button
              type="button"
              onClick={handleReadCurrentWord}
              disabled={!localVoiceEnabled || !speechAvailability.hasVoices}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Read Word</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Lesson List */}
        <aside
          aria-label="Lesson list"
          className="lg:col-span-4 hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3">
            Lessons (1 – 10)
          </h2>
          <div className="space-y-1.5" role="list">
            {PRACTICE_LESSONS.map((item) => {
              const isSelected = item.id === lesson.id;
              const isDone = progress.completedLessonIds.includes(item.id);
              const lessonStat = progress.lessonStats[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLesson(item.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm">
                      {item.number}. {item.title}
                    </span>
                    {isDone && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                        aria-label="Completed"
                      />
                    )}
                  </div>
                  <div
                    className={`mt-0.5 text-xs flex items-center gap-2 ${
                      isSelected
                        ? 'text-indigo-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span>{item.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.subtitle}</span>
                    {lessonStat && lessonStat.bestAccuracy > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{lessonStat.bestAccuracy}%</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Interactive Practice Workspace */}
        <div className="lg:col-span-8 space-y-5">
          {/* Lesson Header & Stage Tabs */}
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  Lesson {lesson.number} of {PRACTICE_LESSONS.length} · {lesson.difficulty}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {lesson.title}: {exercise.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {exercise.instruction}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resetExerciseState(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Restart Lesson</span>
                </button>
                {(hasNextExercise || hasNextLesson) && (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{hasNextExercise ? 'Next Exercise' : 'Next Lesson'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Exercise Stage Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              {lesson.exercises.map((ex, idx) => {
                const active = idx === exerciseIndex;
                const exDone = progress.lessonStats[lesson.id]?.completedExercises.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setExerciseIndex(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {idx + 1}. {ex.title} {exDone ? '✓' : ''}
                  </button>
                );
              })}
            </div>

            {/* Metrics Bar */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Progress</div>
                <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {progressPercent}%
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
                <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {accuracyPercent}%
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Speed</div>
                <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {liveWpm} WPM
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div
              className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Exercise completion progress"
            >
              <div
                className="h-full bg-indigo-600 transition-all duration-150"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Audio-First Prominent Target Card when enabled */}
          {audioFirstMode && (
            <div className="hc-surface rounded-xl border-2 border-purple-400 dark:border-purple-600 bg-purple-50/70 dark:bg-purple-950/30 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-purple-800 dark:text-purple-200">
                  Audio-Guided Target Prompt
                </div>
                <div className="mt-1 font-mono-typing text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                  {isCompleted
                    ? 'Exercise Complete!'
                    : `Type: ${formatCharForSpeech(targetChar || '')}`}
                </div>
                <p className="mt-1 text-sm text-purple-900 dark:text-purple-200">
                  Current word: <strong>{isCompleted ? 'Done' : getCurrentWord(cursorIndex)}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => inputRef.current?.focus()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-purple-700 text-white font-semibold text-sm hover:bg-purple-800 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Focus Typing Box</span>
              </button>
            </div>
          )}

          {/* Target Prompt & Interactive Typing Box */}
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div
              className="font-mono-typing text-xl sm:text-2xl leading-relaxed tracking-wide p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 select-none break-words"
              aria-label={`Target text: ${promptText}`}
            >
              {promptText.split('').map((ch, idx) => {
                const isDone = idx < cursorIndex;
                const isCurrent = idx === cursorIndex && !isCompleted;
                const displayChar = ch === ' ' ? '␣' : ch;

                if (isDone) {
                  return (
                    <span
                      key={idx}
                      className="text-emerald-700 dark:text-emerald-400 font-semibold"
                    >
                      {ch}
                    </span>
                  );
                }

                if (isCurrent) {
                  return (
                    <span
                      key={idx}
                      className={`inline-block px-0.5 rounded underline decoration-2 underline-offset-4 ${
                        mistakesOnCurrent
                          ? 'bg-rose-600 text-white decoration-white'
                          : 'bg-indigo-600 text-white decoration-white'
                      }`}
                    >
                      {displayChar}
                    </span>
                  );
                }

                return (
                  <span key={idx} className="text-slate-500 dark:text-slate-400">
                    {ch}
                  </span>
                );
              })}
            </div>

            {/* Keyboard Input Area */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <label htmlFor="practice-typing-input" className="sr-only">
                Type the lesson characters here
              </label>
              <input
                ref={inputRef}
                id="practice-typing-input"
                type="text"
                value=""
                onChange={() => {}}
                onKeyDown={handleTypingKeyDown}
                placeholder={
                  isCompleted
                    ? 'Exercise completed! Click Restart or Next.'
                    : 'Click here and type the highlighted key...'
                }
                aria-describedby="practice-live-feedback"
                disabled={isCompleted}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="flex-1 rounded-lg border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-950 px-4 py-3 font-mono-typing text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-600 dark:focus:border-indigo-400"
              />
              <button
                type="button"
                onClick={() => resetExerciseState(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Start / Reset</span>
              </button>
            </div>

            {/* Accessible Live Feedback Strip */}
            <div
              id="practice-live-feedback"
              role="status"
              aria-live="polite"
              className={`rounded-lg px-3.5 py-2.5 text-sm font-medium flex items-center justify-between gap-3 ${
                isCompleted
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                  : mistakesOnCurrent
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border border-rose-300 dark:border-rose-700'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200'
              }`}
            >
              <span>{feedbackMessage}</span>
              {isCompleted && (hasNextExercise || hasNextLesson) && (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Visual Keyboard */}
          <KeyboardVisualizer
            targetChar={targetChar}
            lastPressedKey={lastPressedKey}
            lastKeyCorrect={lastKeyCorrect}
            focusKeys={exercise.focusKeys}
          />
        </div>
      </div>
    </section>
  );
};
