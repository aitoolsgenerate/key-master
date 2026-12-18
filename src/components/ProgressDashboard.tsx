import React, { useState } from 'react';
import { Trash2, Trophy, CheckCircle2 } from 'lucide-react';
import { PRACTICE_LESSONS } from '../data/lessons';
import { GAME_CATALOG } from './games/sharedGameData';
import { UserProgress } from '../types/typing';
import { formatDurationClock, formatHumanDuration } from '../utils/typingMetrics';

interface ProgressDashboardProps {
  progress: UserProgress;
  onResetProgress: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  progress,
  onResetProgress,
  onOpenLesson,
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const dailyEntries = Object.values(progress.dailyPractice).sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  const maxDailySeconds = Math.max(
    60,
    ...dailyEntries.slice(0, 7).map((d) => d.seconds)
  );

  const overallLessonPct = Math.round(
    (progress.completedLessonIds.length / PRACTICE_LESSONS.length) * 100
  );

  return (
    <section aria-labelledby="progress-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            id="progress-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
          >
            My Progress Dashboard
          </h1>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            All practice time, lesson completions, typing tests, and game records saved locally in your browser.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-sm font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>Reset Progress</span>
        </button>
      </div>

      {/* In-UI Confirmation Panel (avoids window.confirm) */}
      {confirmResetOpen && (
        <div
          role="alertdialog"
          aria-labelledby="reset-confirm-title"
          className="rounded-xl border-2 border-rose-500 bg-rose-50 dark:bg-rose-950/60 p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <h2
              id="reset-confirm-title"
              className="font-display text-base font-bold text-rose-950 dark:text-rose-100"
            >
              Confirm Reset All Progress?
            </h2>
            <p className="text-sm text-rose-900 dark:text-rose-200 mt-0.5">
              This clears completed lessons, typing test history, game high scores, and daily logs. Your settings and saved custom paragraphs remain untouched.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="px-4 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmResetOpen(false);
              }}
              className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 cursor-pointer"
            >
              Yes, Reset Progress
            </button>
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Practice Time</div>
          <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {formatHumanDuration(progress.totalPracticeSeconds)}
          </div>
        </div>

        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Lessons Completed</div>
          <div className="font-mono-typing text-2xl font-bold text-indigo-700 dark:text-indigo-300 tabular-nums mt-1">
            {progress.completedLessonIds.length} / {PRACTICE_LESSONS.length}
          </div>
        </div>

        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Best WPM</div>
          <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {progress.bestWpm} WPM
          </div>
        </div>

        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Average WPM</div>
          <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {progress.averageWpm} WPM
          </div>
        </div>

        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Best Accuracy</div>
          <div className="font-mono-typing text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
            {progress.bestAccuracy}%
          </div>
        </div>

        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Typing Tests</div>
          <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {progress.totalTests}
          </div>
        </div>

        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Games Played</div>
          <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {progress.gamesPlayed}
          </div>
        </div>

        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Curriculum Mastery</div>
          <div className="font-mono-typing text-2xl font-bold text-purple-700 dark:text-purple-300 tabular-nums mt-1">
            {overallLessonPct}%
          </div>
        </div>
      </div>

      {/* Learning Progress + Highest Game Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Curriculum Learning Progress */}
        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Learning Progress by Lesson
            </h2>
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">
              {overallLessonPct}% Complete
            </span>
          </div>

          <div className="space-y-3">
            {PRACTICE_LESSONS.map((lesson) => {
              const stat = progress.lessonStats[lesson.id];
              const doneExercises = stat ? stat.completedExercises.length : 0;
              const pct = Math.round(
                (doneExercises / lesson.exercises.length) * 100
              );
              const isCompleted = progress.completedLessonIds.includes(lesson.id);

              return (
                <div key={lesson.id} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="font-medium text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-300 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {lesson.number}. {lesson.title}
                      </span>
                      {isCompleted && (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                          aria-label="Completed"
                        />
                      )}
                    </button>
                    <span className="font-mono-typing text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {doneExercises}/{lesson.exercises.length} · Best {stat?.bestWpm || 0} WPM · {stat?.bestAccuracy || 0}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Highest Game Scores + Daily Practice History */}
        <div className="space-y-6">
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-3">
              Highest Game Scores
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GAME_CATALOG.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-sm"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {g.title}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-typing font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                    <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                    {progress.gameHighScores[g.id] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-3">
              Daily Practice History
            </h2>
            {dailyEntries.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Complete any lesson, test, or game to record today’s practice activity.
              </p>
            ) : (
              <div className="space-y-2.5">
                {dailyEntries.slice(0, 7).map((day) => {
                  const widthPct = Math.max(
                    8,
                    Math.round((day.seconds / maxDailySeconds) * 100)
                  );
                  return (
                    <div key={day.date} className="space-y-1 text-sm">
                      <div className="flex items-center justify-between tabular-nums">
                        <span className="font-mono-typing font-medium text-slate-700 dark:text-slate-200">
                          {day.date}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {formatHumanDuration(day.seconds)} · {day.sessions} sessions · Peak {day.bestWpm} WPM
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-purple-600"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Typing Test History */}
      <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-3">
          Recent Typing Tests
        </h2>
        {progress.testHistory.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No typing tests completed yet. Head to the Typing Test tab to record your first benchmark.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Passage</th>
                  <th className="py-2 pr-4">WPM</th>
                  <th className="py-2 pr-4">Accuracy</th>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2">Rating</th>
                </tr>
              </thead>
              <tbody>
                {progress.testHistory.slice(0, 10).map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-slate-100 dark:border-slate-800/60 tabular-nums"
                  >
                    <td className="py-2 pr-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(t.date).toLocaleDateString()}
                    </td>
                    <td className="py-2 pr-4 font-medium text-slate-800 dark:text-slate-200 max-w-xs truncate">
                      {t.sourceLabel}
                    </td>
                    <td className="py-2 pr-4 font-mono-typing font-bold text-indigo-700 dark:text-indigo-300">
                      {t.wpm}
                    </td>
                    <td className="py-2 pr-4">{t.accuracy}%</td>
                    <td className="py-2 pr-4 font-mono-typing">
                      {formatDurationClock(t.timeTakenSec)}
                    </td>
                    <td className="py-2">{t.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
