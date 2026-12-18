import React from 'react';
import {
  Keyboard,
  Timer,
  Gamepad2,
  Ear,
  ArrowRight,
  Volume2,
  Sun,
  Moon,
} from 'lucide-react';
import { AppSection, UserProgress, UserSettings } from '../types/typing';
import { PRACTICE_LESSONS } from '../data/lessons';
import { formatHumanDuration } from '../utils/typingMetrics';
import { SpeechAvailability } from '../services/speechService';

interface HomePageProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  progress: UserProgress;
  speechAvailability: SpeechAvailability;
  onNavigate: (section: AppSection) => void;
  onToggleBlindMode: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  onUpdateSettings,
  progress,
  speechAvailability,
  onNavigate,
  onToggleBlindMode,
}) => {
  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section
        aria-labelledby="home-hero-title"
        className="hc-surface rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <h1
              id="home-hero-title"
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]"
            >
              Master Keyboard Typing with Voice Guidance for Everyone
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Interactive touch-typing lessons, word-by-word spoken typing tests, and 8 keyboard games built for beginners, fast typists, and blind or low-vision learners.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm sm:text-base hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <span>Start Typing Practice</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onToggleBlindMode}
                aria-pressed={settings.blindUserMode}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm sm:text-base border transition-colors cursor-pointer ${
                  settings.blindUserMode
                    ? 'bg-purple-700 border-purple-700 text-white hover:bg-purple-800'
                    : 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-700 text-purple-900 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-900/60'
                }`}
              >
                <Ear className="w-4 h-4" aria-hidden="true" />
                <span>
                  Blind User Mode – Audio Guided Experience:{' '}
                  {settings.blindUserMode ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Display & Audio Preferences Card */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Quick Accessibility Controls
            </h2>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    theme: settings.theme === 'light' ? 'dark' : 'light',
                  })
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  {settings.theme === 'light' ? (
                    <Sun className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  ) : (
                    <Moon className="w-4 h-4 text-indigo-400" aria-hidden="true" />
                  )}
                  <span>Color Theme</span>
                </span>
                <span className="font-semibold capitalize">{settings.theme} Mode</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ highContrast: !settings.highContrast })
                }
                aria-pressed={settings.highContrast}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>High Contrast Mode</span>
                <span className="font-semibold">
                  {settings.highContrast ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  <span>Speech Voices</span>
                </span>
                <span className="font-semibold">
                  {speechAvailability.hasVoices
                    ? `${speechAvailability.voices.length} Ready`
                    : 'Screen Reader Fallback'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Three Main Feature Cards */}
      <section aria-labelledby="main-features-heading" className="space-y-4">
        <h2
          id="main-features-heading"
          className="font-display text-2xl font-bold text-slate-900 dark:text-white"
        >
          Choose How You Want to Train
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                <Keyboard className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Start Typing Practice
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Follow 10 step-by-step lessons covering Home Row, Top Row, Bottom Row, Numbers, Shift, Special Characters, and full paragraphs with live finger hints and spoken letter guidance.
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                10 Lessons · Visual Keyboard · Audio-First Option
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <span>Open Practice Lessons</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Card 2 */}
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                <Timer className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Take a Typing Test
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Test your WPM, CPM, and accuracy with timed passages, custom copy-and-paste paragraphs, random tests, and Word-by-Word Voice Reading that speaks each next word as you finish the previous one.
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                1–10 Min or Custom · 9 Template Categories · Spoken Words
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('test')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors cursor-pointer"
            >
              <span>Launch Typing Test</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Card 3 */}
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                <Gamepad2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Play Typing Games
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Build reflexes across 8 interactive games including Falling Letters, Falling Words, Speed Typing Challenge, Number Master, and the audio-only Blind Typing Challenge.
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                8 Games · Local Leaderboard · Independent Voice Controls
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <span>Play Typing Games</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Progress Strip */}
      <section
        aria-labelledby="home-progress-heading"
        className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2
            id="home-progress-heading"
            className="font-display text-lg font-bold text-slate-900 dark:text-white"
          >
            Your Local Progress Summary
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
          >
            View Full Dashboard →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Lessons Completed</div>
            <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
              {progress.completedLessonIds.length} / {PRACTICE_LESSONS.length}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Best Speed</div>
            <div className="font-mono-typing text-2xl font-bold text-indigo-700 dark:text-indigo-300 tabular-nums mt-1">
              {progress.bestWpm} WPM
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Best Accuracy</div>
            <div className="font-mono-typing text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
              {progress.bestAccuracy}%
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Practice Time</div>
            <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
              {formatHumanDuration(progress.totalPracticeSeconds)}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
