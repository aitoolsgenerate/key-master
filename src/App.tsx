/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  AppSection,
  CustomParagraph,
  GameId,
  SpeedLeaderboardEntry,
  TestResultRecord,
  UserProgress,
  UserSettings,
} from './types/typing';
import {
  deleteCustomParagraphFromStorage,
  loadProgress,
  loadSettings,
  recordGameScore,
  recordPracticeActivity,
  recordTestResult,
  resetProgressStorage,
  saveCustomParagraphToStorage,
  saveSettings,
} from './services/storageService';
import { SpeechAvailability, speechService } from './services/speechService';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { PracticeSection } from './components/PracticeSection';
import { TypingTestSection } from './components/TypingTestSection';
import { GamesSection } from './components/GamesSection';
import { ProgressDashboard } from './components/ProgressDashboard';
import { SettingsPage } from './components/SettingsPage';

const SECTION_TITLES: Record<AppSection, string> = {
  home: 'Home — KeyMaster Accessible Typing Tutor',
  practice: 'Practice Lessons — 10 Interactive Keyboard Modules',
  test: 'Typing Test — Timed Speed, Accuracy & Word-by-Word Voice',
  games: 'Typing Games — 8 Accessible Skill Games',
  progress: 'My Progress Dashboard',
  settings: 'Settings & Accessibility',
};

const VALID_SECTIONS: AppSection[] = [
  'home',
  'practice',
  'test',
  'games',
  'progress',
  'settings',
];

function getSectionFromHash(): AppSection {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_SECTIONS.includes(raw as AppSection)) {
    return raw as AppSection;
  }
  return 'home';
}

export function App() {
  const [activeSection, setActiveSection] = useState<AppSection>(() =>
    getSectionFromHash()
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>('lesson-1');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [speechAvailability, setSpeechAvailability] =
    useState<SpeechAvailability>(() => speechService.getAvailability());
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  // Subscribe to SpeechSynthesis voice availability updates
  useEffect(() => {
    return speechService.subscribe(setSpeechAvailability);
  }, []);

  // Apply theme, high contrast, and font size classes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    root.classList.remove('font-size-large', 'font-size-xl');
    if (settings.fontSize === 'large') {
      root.classList.add('font-size-large');
    } else if (settings.fontSize === 'xl') {
      root.classList.add('font-size-xl');
    }
  }, [settings.theme, settings.highContrast, settings.fontSize]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const announceIfBlindMode = useCallback(
    (message: string, forceSpeak = false) => {
      setLiveAnnouncement(message);
      if (settings.blindUserMode || forceSpeak) {
        speechService.speak(message, {
          rate: settings.speechRate,
          volume: settings.speechVolume,
          voiceURI: settings.voiceURI,
          interrupt: true,
        });
      }
    },
    [
      settings.blindUserMode,
      settings.speechRate,
      settings.speechVolume,
      settings.voiceURI,
    ]
  );

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#main-content') return;
      setActiveSection(getSectionFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = useCallback(
    (section: AppSection) => {
      speechService.cancel();
      setActiveSection(section);
      const targetHash = section === 'home' ? '#/' : `#/${section}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
      const heading = SECTION_TITLES[section];
      setLiveAnnouncement(`Navigated to ${heading}`);
      if (settings.blindUserMode) {
        speechService.speak(heading, {
          rate: settings.speechRate,
          volume: settings.speechVolume,
          voiceURI: settings.voiceURI,
          interrupt: true,
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [
      settings.blindUserMode,
      settings.speechRate,
      settings.speechVolume,
      settings.voiceURI,
    ]
  );

  const handleToggleBlindMode = useCallback(() => {
    setSettings((prev) => {
      const nextBlind = !prev.blindUserMode;
      const next: UserSettings = {
        ...prev,
        blindUserMode: nextBlind,
        voiceEnabled: nextBlind ? true : prev.voiceEnabled,
      };
      saveSettings(next);
      const msg = nextBlind
        ? 'Blind User Mode enabled. Audio guided experience is active.'
        : 'Blind User Mode turned off.';
      setLiveAnnouncement(msg);
      if (nextBlind || prev.voiceEnabled) {
        speechService.speak(msg, {
          rate: next.speechRate,
          volume: next.speechVolume,
          voiceURI: next.voiceURI,
          interrupt: true,
        });
      }
      return next;
    });
  }, []);

  const handleToggleGlobalVoice = useCallback(() => {
    setSettings((prev) => {
      const nextVoice = !prev.voiceEnabled;
      const next = { ...prev, voiceEnabled: nextVoice };
      saveSettings(next);
      if (!nextVoice) {
        speechService.cancel();
        setLiveAnnouncement('Voice guidance turned off.');
      } else {
        setLiveAnnouncement('Voice guidance turned on.');
        speechService.speak('Voice guidance turned on.', {
          rate: next.speechRate,
          volume: next.speechVolume,
          voiceURI: next.voiceURI,
          interrupt: true,
        });
      }
      return next;
    });
  }, []);

  // Optional Alt+Key shortcuts (strictly disabled when customShortcutsEnabled is false)
  useEffect(() => {
    if (!settings.customShortcutsEnabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const key = e.key.toLowerCase();
      if (key === '1') {
        e.preventDefault();
        navigateTo('home');
      } else if (key === '2') {
        e.preventDefault();
        navigateTo('practice');
      } else if (key === '3') {
        e.preventDefault();
        navigateTo('test');
      } else if (key === '4') {
        e.preventDefault();
        navigateTo('games');
      } else if (key === '5') {
        e.preventDefault();
        navigateTo('progress');
      } else if (key === '6') {
        e.preventDefault();
        navigateTo('settings');
      } else if (key === 'v') {
        e.preventDefault();
        handleToggleGlobalVoice();
      } else if (key === 'b') {
        e.preventDefault();
        handleToggleBlindMode();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    settings.customShortcutsEnabled,
    navigateTo,
    handleToggleGlobalVoice,
    handleToggleBlindMode,
  ]);

  const handleRecordPractice = useCallback(
    (payload: {
      lessonId: string;
      exerciseId: string;
      totalExercisesInLesson: number;
      wpm: number;
      accuracy: number;
      durationSec: number;
    }) => {
      setProgress((prev) => recordPracticeActivity(prev, payload));
    },
    []
  );

  const handleRecordTestResult = useCallback((result: TestResultRecord) => {
    setProgress((prev) => recordTestResult(prev, result));
  }, []);

  const handleRecordGame = useCallback(
    (
      gameId: GameId,
      score: number,
      durationSec: number,
      speedEntry?: SpeedLeaderboardEntry
    ) => {
      setProgress((prev) =>
        recordGameScore(prev, gameId, score, durationSec, speedEntry)
      );
    },
    []
  );

  const handleSaveParagraph = useCallback((paragraph: CustomParagraph) => {
    setProgress((prev) => saveCustomParagraphToStorage(prev, paragraph));
    announceIfBlindMode(`Saved custom paragraph ${paragraph.title}`);
  }, [announceIfBlindMode]);

  const handleDeleteParagraph = useCallback((id: string) => {
    setProgress((prev) => deleteCustomParagraphFromStorage(prev, id));
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    announceIfBlindMode('All typing progress has been reset.');
  }, [announceIfBlindMode]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Screen Reader Global Live Announcer */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <Header
        activeSection={activeSection}
        onNavigate={navigateTo}
        voiceEnabled={settings.voiceEnabled}
        onToggleGlobalVoice={handleToggleGlobalVoice}
      />

      {settings.blindUserMode && (
        <div className="bg-purple-700 text-white text-xs sm:text-sm py-2 px-4 text-center font-medium">
          Blind User Mode – Audio Guided Experience Active ·{' '}
          <button
            type="button"
            onClick={handleToggleBlindMode}
            className="underline font-semibold hover:text-purple-100 cursor-pointer"
          >
            Turn Off
          </button>
        </div>
      )}

      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeSection === 'home' && (
          <HomePage
            settings={settings}
            onUpdateSettings={updateSettings}
            progress={progress}
            speechAvailability={speechAvailability}
            onNavigate={navigateTo}
            onToggleBlindMode={handleToggleBlindMode}
          />
        )}

        {activeSection === 'practice' && (
          <PracticeSection
            settings={settings}
            onUpdateSettings={updateSettings}
            progress={progress}
            speechAvailability={speechAvailability}
            onRecordPractice={handleRecordPractice}
            initialLessonId={selectedLessonId}
          />
        )}

        {activeSection === 'test' && (
          <TypingTestSection
            settings={settings}
            onUpdateSettings={updateSettings}
            progress={progress}
            speechAvailability={speechAvailability}
            onRecordTestResult={handleRecordTestResult}
            onSaveCustomParagraph={handleSaveParagraph}
            onDeleteCustomParagraph={handleDeleteParagraph}
          />
        )}

        {activeSection === 'games' && (
          <GamesSection
            settings={settings}
            onUpdateSettings={updateSettings}
            progress={progress}
            speechAvailability={speechAvailability}
            onRecordGame={handleRecordGame}
          />
        )}

        {activeSection === 'progress' && (
          <ProgressDashboard
            progress={progress}
            onResetProgress={handleResetProgress}
            onOpenLesson={(lessonId) => {
              setSelectedLessonId(lessonId);
              navigateTo('practice');
            }}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsPage
            settings={settings}
            onUpdateSettings={updateSettings}
            onToggleBlindMode={handleToggleBlindMode}
            speechAvailability={speechAvailability}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <span>KeyMaster — Accessible Typing Tutor</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo('practice')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() => navigateTo('test')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Typing Test
            </button>
            <button
              type="button"
              onClick={() => navigateTo('games')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Games
            </button>
            <button
              type="button"
              onClick={() => navigateTo('settings')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Accessibility Settings
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
