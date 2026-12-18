import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Flag,
  Volume2,
  BookOpen,
  Trash2,
  Save,
  Shuffle,
  CheckCircle2,
} from 'lucide-react';
import { PRACTICE_LESSONS } from '../data/lessons';
import {
  TEST_TEMPLATES,
  TEST_TEMPLATE_CATEGORIES,
  generateRandomTestText,
} from '../data/testTemplates';
import {
  CustomParagraph,
  TestResultRecord,
  TestTemplateCategory,
  UserProgress,
  UserSettings,
} from '../types/typing';
import { SpeechAvailability, speechService } from '../services/speechService';
import { soundService } from '../services/soundService';
import {
  calculateTypingMetrics,
  formatDurationClock,
  getPerformanceRating,
} from '../utils/typingMetrics';
import { VoiceControlBar } from './VoiceControlBar';

type TextSourceTab = 'templates' | 'custom' | 'random' | 'lessons';
type TestStatus = 'idle' | 'running' | 'paused' | 'finished';

interface TypingTestSectionProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  progress: UserProgress;
  speechAvailability: SpeechAvailability;
  onRecordTestResult: (result: TestResultRecord) => void;
  onSaveCustomParagraph: (paragraph: CustomParagraph) => void;
  onDeleteCustomParagraph: (id: string) => void;
}

const PRESET_DURATIONS = [
  { label: '1 Min', seconds: 60 },
  { label: '2 Min', seconds: 120 },
  { label: '3 Min', seconds: 180 },
  { label: '5 Min', seconds: 300 },
  { label: '10 Min', seconds: 600 },
];

export const TypingTestSection: React.FC<TypingTestSectionProps> = ({
  settings,
  onUpdateSettings,
  progress,
  speechAvailability,
  onRecordTestResult,
  onSaveCustomParagraph,
  onDeleteCustomParagraph,
}) => {
  // Duration state
  const [durationMode, setDurationMode] = useState<'preset' | 'custom'>('preset');
  const [durationSec, setDurationSec] = useState<number>(
    settings.defaultTestDurationSec || 60
  );
  const [customMinutes, setCustomMinutes] = useState<number>(1);
  const [customSeconds, setCustomSeconds] = useState<number>(30);

  // Text source selection
  const [sourceTab, setSourceTab] = useState<TextSourceTab>('templates');
  const [selectedCategory, setSelectedCategory] =
    useState<TestTemplateCategory>('Beginner English');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    TEST_TEMPLATES[0].id
  );

  // Custom paragraph state
  const [customTitle, setCustomTitle] = useState<string>('My Custom Paragraph');
  const [customText, setCustomText] = useState<string>(
    'Paste or type your own custom paragraph here to practice typing with real-time accuracy and word-by-word voice guidance.'
  );

  // Random test state
  const [randomDifficulty, setRandomDifficulty] = useState<
    'beginner' | 'intermediate' | 'advanced'
  >('intermediate');
  const [randomMode, setRandomMode] = useState<'words' | 'sentences' | 'paragraph'>(
    'paragraph'
  );
  const [randomText, setRandomText] = useState<string>(() =>
    generateRandomTestText('intermediate', 'paragraph')
  );

  // Practice from lessons state
  const [lessonId, setLessonId] = useState<string>(PRACTICE_LESSONS[0].id);
  const [lessonExIdx, setLessonExIdx] = useState<number>(2);

  // Voice Reading state
  const [testVoiceEnabled, setTestVoiceEnabled] = useState<boolean>(
    settings.voiceEnabled || settings.testWordVoiceDefault || settings.blindUserMode
  );
  const [wordByWordEnabled, setWordByWordEnabled] = useState<boolean>(
    settings.testWordVoiceDefault || settings.blindUserMode
  );
  const [speakMistakes, setSpeakMistakes] = useState<boolean>(
    settings.testSpeakMistakes
  );
  const [voicePaused, setVoicePaused] = useState<boolean>(false);

  // Active test state
  const [status, setStatus] = useState<TestStatus>('idle');
  const [typedText, setTypedText] = useState<string>('');
  const [remainingSec, setRemainingSec] = useState<number>(durationSec);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [lastResult, setLastResult] = useState<TestResultRecord | null>(null);

  const lastSpokenWordIdxRef = useRef<number>(-1);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (settings.blindUserMode) {
      setTestVoiceEnabled(true);
      setWordByWordEnabled(true);
    }
  }, [settings.blindUserMode]);

  const templatesInCategory = useMemo(
    () => TEST_TEMPLATES.filter((t) => t.category === selectedCategory),
    [selectedCategory]
  );

  const activeLesson = useMemo(
    () => PRACTICE_LESSONS.find((l) => l.id === lessonId) || PRACTICE_LESSONS[0],
    [lessonId]
  );

  const { targetText, sourceLabel } = useMemo(() => {
    if (sourceTab === 'templates') {
      const found =
        TEST_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
        templatesInCategory[0] ||
        TEST_TEMPLATES[0];
      return { targetText: found.text.trim(), sourceLabel: `${found.category}: ${found.title}` };
    }
    if (sourceTab === 'custom') {
      const cleaned = customText.replace(/\s+/g, ' ').trim();
      return {
        targetText: cleaned || 'Enter or paste text above before starting the typing test.',
        sourceLabel: `Custom: ${customTitle.trim() || 'Untitled'}`,
      };
    }
    if (sourceTab === 'random') {
      return {
        targetText: randomText.trim(),
        sourceLabel: `Random ${randomDifficulty} ${randomMode}`,
      };
    }
    const ex = activeLesson.exercises[lessonExIdx] || activeLesson.exercises[0];
    return {
      targetText: ex.promptText.trim(),
      sourceLabel: `Lesson ${activeLesson.number}: ${ex.title}`,
    };
  }, [
    sourceTab,
    selectedTemplateId,
    templatesInCategory,
    customText,
    customTitle,
    randomText,
    randomDifficulty,
    randomMode,
    activeLesson,
    lessonExIdx,
  ]);

  const targetWords = useMemo(
    () => targetText.split(/\s+/).filter(Boolean),
    [targetText]
  );

  // Determine current word index based on spaces typed
  const currentWordIndex = useMemo(() => {
    if (!typedText) return 0;
    const spaces = (typedText.match(/ /g) || []).length;
    return Math.min(spaces, Math.max(0, targetWords.length - 1));
  }, [typedText, targetWords.length]);

  const effectiveDurationSec =
    durationMode === 'custom'
      ? Math.max(10, customMinutes * 60 + customSeconds)
      : durationSec;

  // Reset test when source text or duration changes while idle
  useEffect(() => {
    if (status === 'idle') {
      setRemainingSec(effectiveDurationSec);
      setElapsedSec(0);
    }
  }, [effectiveDurationSec, targetText, status]);

  // Timer tick when running
  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  // Auto-finish when remainingSec hits 0
  useEffect(() => {
    if (status === 'running' && remainingSec === 0) {
      finishTest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec, status]);

  const speak = (text: string) => {
    if (!testVoiceEnabled || voicePaused) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const finishTest = (overrideTyped?: string) => {
    const finalTyped = overrideTyped !== undefined ? overrideTyped : typedText;
    const actualElapsed = Math.max(1, elapsedSec || effectiveDurationSec - remainingSec || 1);
    const metrics = calculateTypingMetrics(targetText, finalTyped, actualElapsed);
    const rating = getPerformanceRating(metrics.wpm, metrics.accuracy);

    const record: TestResultRecord = {
      id: `test-${Date.now()}`,
      date: new Date().toISOString(),
      sourceLabel,
      durationSec: effectiveDurationSec,
      timeTakenSec: actualElapsed,
      wpm: metrics.wpm,
      cpm: metrics.cpm,
      accuracy: metrics.accuracy,
      correctChars: metrics.correctChars,
      incorrectChars: metrics.incorrectChars,
      totalWords: metrics.correctWords,
      rating,
    };

    setStatus('finished');
    setLastResult(record);
    onRecordTestResult(record);
    soundService.playComplete(settings.soundEffectsEnabled);

    if (testVoiceEnabled && !voicePaused) {
      speechService.speak(
        `Test finished. Speed ${record.wpm} words per minute. Accuracy ${record.accuracy} percent. Rating: ${record.rating}.`,
        {
          rate: settings.speechRate,
          volume: settings.speechVolume,
          voiceURI: settings.voiceURI,
          interrupt: true,
        }
      );
    }
  };

  const startTest = () => {
    speechService.cancel();
    setTypedText('');
    setRemainingSec(effectiveDurationSec);
    setElapsedSec(0);
    setLastResult(null);
    setVoicePaused(false);
    lastSpokenWordIdxRef.current = -1;
    setStatus('running');

    if (testVoiceEnabled && wordByWordEnabled && targetWords.length > 0) {
      lastSpokenWordIdxRef.current = 0;
      speechService.speak(targetWords[0], {
        rate: settings.speechRate,
        volume: settings.speechVolume,
        voiceURI: settings.voiceURI,
        interrupt: true,
      });
    }

    setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
  };

  const pauseTest = () => {
    if (status !== 'running') return;
    setStatus('paused');
    speechService.cancel();
  };

  const resumeTest = () => {
    if (status !== 'paused') return;
    setStatus('running');
    if (testVoiceEnabled && wordByWordEnabled && !voicePaused) {
      const word = targetWords[currentWordIndex];
      if (word) speak(word);
    }
    setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
  };

  const restartTest = () => {
    speechService.cancel();
    setStatus('idle');
    setTypedText('');
    setRemainingSec(effectiveDurationSec);
    setElapsedSec(0);
    setLastResult(null);
    lastSpokenWordIdxRef.current = -1;
  };

  const handleTypingChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = e.target.value;

    // Auto-start test if user begins typing in idle state
    if (status === 'idle') {
      setStatus('running');
      setRemainingSec(effectiveDurationSec);
      setElapsedSec(0);
      lastSpokenWordIdxRef.current = 0;
    } else if (status === 'paused' || status === 'finished') {
      return;
    }

    // Play subtle audio cue for last typed character
    if (nextValue.length > typedText.length) {
      const idx = nextValue.length - 1;
      const typedChar = nextValue[idx];
      const expectedChar = targetText[idx];
      if (typedChar === expectedChar) {
        soundService.playCorrect(settings.soundEffectsEnabled);
      } else {
        soundService.playError(settings.soundEffectsEnabled);
      }
    }

    setTypedText(nextValue);

    // Word-by-word voice reading logic
    if (
      testVoiceEnabled &&
      wordByWordEnabled &&
      !voicePaused &&
      nextValue.endsWith(' ') &&
      nextValue.length > typedText.length
    ) {
      const completedTokens = nextValue.trimEnd().split(' ');
      const completedIdx = completedTokens.length - 1;
      const typedWord = completedTokens[completedIdx] || '';
      const expectedWord = targetWords[completedIdx] || '';
      const nextIdx = completedIdx + 1;

      if (nextIdx < targetWords.length && nextIdx > lastSpokenWordIdxRef.current) {
        const nextWord = targetWords[nextIdx];
        if (typedWord === expectedWord) {
          lastSpokenWordIdxRef.current = nextIdx;
          speak(nextWord);
        } else if (speakMistakes) {
          lastSpokenWordIdxRef.current = nextIdx;
          speak(`Expected ${expectedWord}. Next word: ${nextWord}`);
        } else {
          lastSpokenWordIdxRef.current = nextIdx;
          speak(nextWord);
        }
      }
    }

    // Auto-finish if entire target paragraph has been typed
    if (nextValue.length >= targetText.length) {
      finishTest(nextValue);
    }
  };

  const handleRepeatCurrentWord = () => {
    const word = targetWords[currentWordIndex];
    if (word) {
      speechService.speak(word, {
        rate: settings.speechRate,
        volume: settings.speechVolume,
        voiceURI: settings.voiceURI,
        interrupt: true,
      });
    }
  };

  const handleHearEntireParagraph = () => {
    setVoicePaused(false);
    speechService.speak(targetText, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const handleTogglePauseVoice = () => {
    if (voicePaused) {
      setVoicePaused(false);
      speechService.resume();
    } else {
      setVoicePaused(true);
      speechService.pause();
    }
  };

  const handleSaveParagraph = () => {
    const cleaned = customText.trim();
    if (!cleaned) return;
    onSaveCustomParagraph({
      id: `custom-${Date.now()}`,
      title: customTitle.trim() || 'Saved Paragraph',
      text: cleaned,
      createdAt: new Date().toISOString(),
    });
  };

  const liveMetrics = useMemo(
    () =>
      calculateTypingMetrics(
        targetText,
        typedText,
        Math.max(1, elapsedSec)
      ),
    [targetText, typedText, elapsedSec]
  );

  // Split target text into word tokens with character offsets for crisp highlighting
  const wordTokens = useMemo(() => {
    const tokens: { word: string; startIndex: number; wordIndex: number }[] = [];
    let idx = 0;
    const rawParts = targetText.split(' ');
    rawParts.forEach((word, wIdx) => {
      tokens.push({ word, startIndex: idx, wordIndex: wIdx });
      idx += word.length + 1;
    });
    return tokens;
  }, [targetText]);

  return (
    <section aria-labelledby="test-heading" className="space-y-6">
      <div>
        <h1
          id="test-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
        >
          Typing Test &amp; Word-by-Word Voice Mode
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          Measure WPM, CPM, and accuracy with built-in templates, custom paragraphs, random passages, or audio-guided word reading.
        </p>
      </div>

      {/* Independent Voice Reading Controls */}
      <VoiceControlBar
        voiceEnabled={testVoiceEnabled}
        onToggleVoice={() => {
          const next = !testVoiceEnabled;
          setTestVoiceEnabled(next);
          if (!next) speechService.cancel();
        }}
        speechRate={settings.speechRate}
        onChangeRate={(rate) => onUpdateSettings({ speechRate: rate })}
        voiceURI={settings.voiceURI}
        onChangeVoiceURI={(uri) => onUpdateSettings({ voiceURI: uri })}
        availability={speechAvailability}
        onRepeat={handleRepeatCurrentWord}
        repeatLabel="Repeat Word"
        onStopSpeech={() => speechService.cancel()}
        extraActions={
          <>
            <button
              type="button"
              onClick={() => setWordByWordEnabled((p) => !p)}
              aria-pressed={wordByWordEnabled}
              className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                wordByWordEnabled
                  ? 'bg-purple-700 border-purple-700 text-white hover:bg-purple-800'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              Word-by-Word: {wordByWordEnabled ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleHearEntireParagraph}
              disabled={!testVoiceEnabled || !speechAvailability.hasVoices}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Hear Paragraph</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePauseVoice}
              disabled={!testVoiceEnabled || !speechAvailability.hasVoices}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              {voicePaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span>{voicePaused ? 'Resume Voice' : 'Pause Voice'}</span>
            </button>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 px-2 cursor-pointer">
              <input
                type="checkbox"
                checked={speakMistakes}
                onChange={(e) => setSpeakMistakes(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              <span className="whitespace-nowrap">Spoken corrections</span>
            </label>
          </>
        }
      />

      {/* Configuration Row: Duration + Text Source */}
      <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        {/* Duration Picker */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 mr-1">
              Test Duration:
            </span>
            {PRESET_DURATIONS.map((d) => {
              const active = durationMode === 'preset' && durationSec === d.seconds;
              return (
                <button
                  key={d.seconds}
                  type="button"
                  disabled={status === 'running' || status === 'paused'}
                  onClick={() => {
                    setDurationMode('preset');
                    setDurationSec(d.seconds);
                    setRemainingSec(d.seconds);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}

            <button
              type="button"
              disabled={status === 'running' || status === 'paused'}
              onClick={() => setDurationMode('custom')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer ${
                durationMode === 'custom'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Custom
            </button>
          </div>

          {durationMode === 'custom' && (
            <div className="flex items-center gap-2 text-sm">
              <label className="flex items-center gap-1">
                <span>Min:</span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  disabled={status === 'running' || status === 'paused'}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Math.max(0, Number(e.target.value)))}
                  className="w-16 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 tabular-nums"
                />
              </label>
              <label className="flex items-center gap-1">
                <span>Sec:</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  disabled={status === 'running' || status === 'paused'}
                  value={customSeconds}
                  onChange={(e) =>
                    setCustomSeconds(Math.min(59, Math.max(0, Number(e.target.value))))
                  }
                  className="w-16 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 tabular-nums"
                />
              </label>
            </div>
          )}
        </div>

        {/* 4 Text Source Option Tabs */}
        <div>
          <div
            role="tablist"
            aria-label="Test text source options"
            className="flex flex-wrap gap-1.5 mb-4"
          >
            {(
              [
                { id: 'templates', label: '1. Built-in Templates' },
                { id: 'custom', label: '2. Custom Paragraph' },
                { id: 'random', label: '3. Random Test' },
                { id: 'lessons', label: '4. Practice from Lessons' },
              ] as { id: TextSourceTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={sourceTab === tab.id}
                disabled={status === 'running' || status === 'paused'}
                onClick={() => setSourceTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer ${
                  sourceTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Option 1: Built-in Templates */}
          {sourceTab === 'templates' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Category
                </span>
                <select
                  value={selectedCategory}
                  disabled={status === 'running' || status === 'paused'}
                  onChange={(e) => {
                    const cat = e.target.value as TestTemplateCategory;
                    setSelectedCategory(cat);
                    const first = TEST_TEMPLATES.find((t) => t.category === cat);
                    if (first) setSelectedTemplateId(first.id);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  {TEST_TEMPLATE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Passage
                </span>
                <select
                  value={selectedTemplateId}
                  disabled={status === 'running' || status === 'paused'}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  {templatesInCategory.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {/* Option 2: Custom Paragraph */}
          {sourceTab === 'custom' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Paragraph title"
                  aria-label="Custom paragraph title"
                  disabled={status === 'running' || status === 'paused'}
                  className="flex-1 min-w-48 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleSaveParagraph}
                  disabled={!customText.trim() || status === 'running' || status === 'paused'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Save Paragraph</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCustomText('')}
                  disabled={status === 'running' || status === 'paused'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>

              <label className="block">
                <span className="sr-only">Write or paste your custom test paragraph</span>
                <textarea
                  rows={3}
                  value={customText}
                  disabled={status === 'running' || status === 'paused'}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Write or paste (Ctrl+V / Cmd+V) your own paragraph here..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </label>

              {progress.savedParagraphs.length > 0 && (
                <div className="pt-1">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Saved Custom Paragraphs ({progress.savedParagraphs.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {progress.savedParagraphs.map((saved) => (
                      <div
                        key={saved.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                      >
                        <button
                          type="button"
                          disabled={status === 'running' || status === 'paused'}
                          onClick={() => {
                            setCustomTitle(saved.title);
                            setCustomText(saved.text);
                          }}
                          className="font-medium text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                        >
                          {saved.title}
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete saved paragraph ${saved.title}`}
                          onClick={() => onDeleteCustomParagraph(saved.id)}
                          className="text-slate-400 hover:text-rose-600 ml-1 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Option 3: Random Test */}
          {sourceTab === 'random' && (
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Difficulty
                </span>
                <select
                  value={randomDifficulty}
                  disabled={status === 'running' || status === 'paused'}
                  onChange={(e) => {
                    const diff = e.target.value as 'beginner' | 'intermediate' | 'advanced';
                    setRandomDifficulty(diff);
                    setRandomText(generateRandomTestText(diff, randomMode));
                  }}
                  className="mt-1 block rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>

              <label className="text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Format
                </span>
                <select
                  value={randomMode}
                  disabled={status === 'running' || status === 'paused'}
                  onChange={(e) => {
                    const mode = e.target.value as 'words' | 'sentences' | 'paragraph';
                    setRandomMode(mode);
                    setRandomText(generateRandomTestText(randomDifficulty, mode));
                  }}
                  className="mt-1 block rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="words">Random Words</option>
                  <option value="sentences">Random Sentences</option>
                  <option value="paragraph">Random Paragraph</option>
                </select>
              </label>

              <button
                type="button"
                disabled={status === 'running' || status === 'paused'}
                onClick={() =>
                  setRandomText(generateRandomTestText(randomDifficulty, randomMode))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                <span>Generate New Text</span>
              </button>
            </div>
          )}

          {/* Option 4: Practice from Lessons */}
          {sourceTab === 'lessons' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Select Practice Lesson
                </span>
                <select
                  value={lessonId}
                  disabled={status === 'running' || status === 'paused'}
                  onChange={(e) => {
                    setLessonId(e.target.value);
                    setLessonExIdx(0);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  {PRACTICE_LESSONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      Lesson {l.number}: {l.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Select Exercise
                </span>
                <select
                  value={lessonExIdx}
                  disabled={status === 'running' || status === 'paused'}
                  onChange={(e) => setLessonExIdx(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  {activeLesson.exercises.map((ex, idx) => (
                    <option key={ex.id} value={idx}>
                      {idx + 1}. {ex.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Live Test HUD + Action Controls */}
      <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Source: <span className="text-slate-900 dark:text-white font-semibold">{sourceLabel}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(status === 'idle' || status === 'finished') && (
              <button
                type="button"
                onClick={startTest}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Start Test</span>
              </button>
            )}

            {status === 'running' && (
              <button
                type="button"
                onClick={pauseTest}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pause className="w-4 h-4" aria-hidden="true" />
                <span>Pause Test</span>
              </button>
            )}

            {status === 'paused' && (
              <button
                type="button"
                onClick={resumeTest}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Resume Test</span>
              </button>
            )}

            {(status === 'running' || status === 'paused') && (
              <button
                type="button"
                onClick={() => finishTest()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Flag className="w-4 h-4" aria-hidden="true" />
                <span>Finish Test</span>
              </button>
            )}

            <button
              type="button"
              onClick={restartTest}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Restart Test</span>
            </button>
          </div>
        </div>

        {/* 6 Live Metric Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Time Left</div>
            <div className="font-mono-typing text-xl font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
              {formatDurationClock(remainingSec)}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Speed</div>
            <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {liveMetrics.wpm} WPM
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Char Speed</div>
            <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {liveMetrics.cpm} CPM
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
            <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {liveMetrics.accuracy}%
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Correct Chars</div>
            <div className="font-mono-typing text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {liveMetrics.correctChars}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Errors</div>
            <div className="font-mono-typing text-xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
              {liveMetrics.incorrectChars}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
          role="progressbar"
          aria-valuenow={liveMetrics.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Typing test progress"
        >
          <div
            className="h-full bg-indigo-600 transition-all duration-150"
            style={{ width: `${liveMetrics.progressPercent}%` }}
          />
        </div>

        {/* Current Word Banner for Screen Readers & Word-by-Word Voice Clarity */}
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-4 py-2.5 text-sm"
        >
          <div>
            <span className="text-indigo-900 dark:text-indigo-200 font-medium">
              Current Word:{' '}
            </span>
            <strong className="font-mono-typing text-base text-indigo-700 dark:text-indigo-300">
              {targetWords[currentWordIndex] || ''}
            </strong>
          </div>
          <span className="text-xs text-indigo-700 dark:text-indigo-300 tabular-nums">
            Word {Math.min(currentWordIndex + 1, targetWords.length)} of {targetWords.length}
          </span>
        </div>

        {/* Target Paragraph Display */}
        <div
          className="font-mono-typing text-lg sm:text-xl leading-relaxed p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 select-none"
          aria-label={`Target passage: ${targetText}`}
        >
          {wordTokens.map((token) => {
            const isActiveWord =
              token.wordIndex === currentWordIndex && status !== 'finished';
            return (
              <React.Fragment key={token.wordIndex}>
                <span
                  className={`inline-block rounded px-1 py-0.5 ${
                    isActiveWord
                      ? 'bg-indigo-100 dark:bg-indigo-900/60 ring-1 ring-indigo-400 dark:ring-indigo-500'
                      : ''
                  }`}
                >
                  {token.word.split('').map((ch, charOffset) => {
                    const globalIdx = token.startIndex + charOffset;
                    const typedChar = typedText[globalIdx];
                    if (typedChar === undefined) {
                      const isCursor = globalIdx === typedText.length && status !== 'finished';
                      return (
                        <span
                          key={charOffset}
                          className={
                            isCursor
                              ? 'underline decoration-2 decoration-indigo-600 dark:decoration-indigo-400 text-slate-900 dark:text-white font-semibold'
                              : 'text-slate-600 dark:text-slate-400'
                          }
                        >
                          {ch}
                        </span>
                      );
                    }
                    if (typedChar === ch) {
                      return (
                        <span
                          key={charOffset}
                          className="text-emerald-700 dark:text-emerald-400 font-semibold"
                        >
                          {ch}
                        </span>
                      );
                    }
                    return (
                      <span
                        key={charOffset}
                        className="bg-rose-100 dark:bg-rose-900/70 text-rose-800 dark:text-rose-200 underline decoration-wavy decoration-rose-600"
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>{' '}
              </React.Fragment>
            );
          })}
        </div>

        {/* Typing Input Area */}
        <div>
          <label
            htmlFor="typing-test-input"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Typing Input Area
          </label>
          <textarea
            ref={inputRef}
            id="typing-test-input"
            rows={4}
            value={typedText}
            onChange={handleTypingChange}
            disabled={status === 'paused' || status === 'finished'}
            placeholder={
              status === 'paused'
                ? 'Test paused. Click Resume Test to continue.'
                : status === 'finished'
                ? 'Test complete. Click Restart Test or Start Test for another round.'
                : 'Click Start Test or start typing here directly...'
            }
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-950 p-4 font-mono-typing text-base sm:text-lg text-slate-900 dark:text-white focus:border-indigo-600 dark:focus:border-indigo-400 disabled:opacity-60"
          />
        </div>
      </div>

      {/* Final Results Card */}
      {status === 'finished' && lastResult && (
        <div
          role="region"
          aria-labelledby="test-results-heading"
          className="hc-surface rounded-xl border-2 border-emerald-500 dark:border-emerald-600 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="w-6 h-6 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <div>
                <h2
                  id="test-results-heading"
                  className="font-display text-xl font-bold text-slate-900 dark:text-white"
                >
                  Final Typing Test Results
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Performance Rating:{' '}
                  <strong className="text-indigo-700 dark:text-indigo-300">
                    {lastResult.rating}
                  </strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                speechService.speak(
                  `Final typing test results. Typing speed ${lastResult.wpm} words per minute, or ${lastResult.cpm} characters per minute. Accuracy ${lastResult.accuracy} percent. Correct characters ${lastResult.correctChars}. Incorrect characters ${lastResult.incorrectChars}. Performance rating ${lastResult.rating}.`,
                  {
                    rate: settings.speechRate,
                    volume: settings.speechVolume,
                    voiceURI: settings.voiceURI,
                    interrupt: true,
                  }
                )
              }
              disabled={!speechAvailability.hasVoices}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-45 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Read Results Aloud</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Typing Speed</div>
              <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {lastResult.wpm} WPM
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
              <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {lastResult.accuracy}%
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Correct Chars</div>
              <div className="font-mono-typing text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {lastResult.correctChars}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Incorrect Chars</div>
              <div className="font-mono-typing text-xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                {lastResult.incorrectChars}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Words</div>
              <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {lastResult.totalWords}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Time Taken</div>
              <div className="font-mono-typing text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {formatDurationClock(lastResult.timeTakenSec)}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
