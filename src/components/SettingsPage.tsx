import React from 'react';
import { Volume2, AlertCircle } from 'lucide-react';
import { FontScale, UserSettings } from '../types/typing';
import { SpeechAvailability, speechService } from '../services/speechService';

interface SettingsPageProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onToggleBlindMode: () => void;
  speechAvailability: SpeechAvailability;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onToggleBlindMode,
  speechAvailability,
}) => {
  const speechReady = speechAvailability.supported && speechAvailability.hasVoices;

  const handleTestVoice = () => {
    speechService.speak(
      'KeyMaster voice guidance is active. Adjust speed and volume to your preferred comfort level.',
      {
        rate: settings.speechRate,
        volume: settings.speechVolume,
        voiceURI: settings.voiceURI,
        interrupt: true,
      }
    );
  };

  return (
    <section aria-labelledby="settings-heading" className="space-y-6">
      <div>
        <h1
          id="settings-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
        >
          Settings &amp; Accessibility
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          Customize voice synthesis, Blind User Mode, display contrast, keyboard shortcuts, and test defaults. All changes save automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Voice & Blind User Mode */}
        <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Voice &amp; Audio Guidance
          </h2>

          {!speechReady && speechAvailability.fallbackMessage && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-3 py-2.5 text-sm text-amber-900 dark:text-amber-200"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{speechAvailability.fallbackMessage}</span>
            </div>
          )}

          {/* Blind User Mode */}
          <div className="rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50/70 dark:bg-purple-950/30 p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">
                Blind User Mode – Audio Guided Experience
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Automatically enables voice guidance, announces navigation headings, speaks lesson instructions, typing mistakes, and test results.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.blindUserMode}
              onClick={onToggleBlindMode}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                settings.blindUserMode
                  ? 'bg-purple-700 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            >
              {settings.blindUserMode ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Global Voice ON/OFF */}
          <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="font-medium text-slate-900 dark:text-white">Voice Guidance</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Enable browser Text-to-Speech across lessons, tests, and games
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.voiceEnabled}
              onClick={() => {
                const next = !settings.voiceEnabled;
                onUpdateSettings({ voiceEnabled: next });
                if (!next) speechService.cancel();
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
                settings.voiceEnabled
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {settings.voiceEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Sound Effects */}
          <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="font-medium text-slate-900 dark:text-white">Sound Effects</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Play subtle audio tones for correct hits, errors, and completions
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEffectsEnabled}
              onClick={() =>
                onUpdateSettings({ soundEffectsEnabled: !settings.soundEffectsEnabled })
              }
              className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
                settings.soundEffectsEnabled
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {settings.soundEffectsEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Voice Selection */}
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              System Voice
            </span>
            <select
              value={settings.voiceURI}
              disabled={!speechReady}
              onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white disabled:opacity-50"
            >
              <option value="">System Default Voice</option>
              {speechAvailability.voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>

          {/* Speech Speed */}
          <label className="block space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-800 dark:text-slate-100">
                Speech Speed
              </span>
              <span className="font-mono-typing font-semibold tabular-nums">
                {settings.speechRate.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={settings.speechRate}
              onChange={(e) =>
                onUpdateSettings({ speechRate: parseFloat(e.target.value) })
              }
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </label>

          {/* Voice Volume */}
          <label className="block space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-800 dark:text-slate-100">
                Voice Volume
              </span>
              <span className="font-mono-typing font-semibold tabular-nums">
                {Math.round(settings.speechVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.speechVolume}
              onChange={(e) =>
                onUpdateSettings({ speechVolume: parseFloat(e.target.value) })
              }
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={handleTestVoice}
            disabled={!speechReady}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-45 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Test Current Voice</span>
          </button>
        </div>

        {/* Display, Keyboard Shortcuts & Typing Test Preferences */}
        <div className="space-y-6">
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Visual Appearance &amp; Contrast
            </h2>

            {/* Light / Dark Mode */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-medium text-slate-900 dark:text-white">Theme Mode</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Switch between clean Light Mode and low-glare Dark Mode
                </div>
              </div>
              <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    settings.theme === 'light'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'bg-slate-950 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>

            {/* High Contrast Mode */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-medium text-slate-900 dark:text-white">
                  High Contrast Mode
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Stronger borders, thicker focus outlines, and maximum text contrast
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.highContrast}
                onClick={() =>
                  onUpdateSettings({ highContrast: !settings.highContrast })
                }
                className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
                  settings.highContrast
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {settings.highContrast ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Font Size */}
            <div className="flex items-center justify-between gap-4 py-2">
              <div>
                <div className="font-medium text-slate-900 dark:text-white">Text Size</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Scale interface typography for low-vision readability
                </div>
              </div>
              <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                {(
                  [
                    { id: 'standard', label: 'Standard' },
                    { id: 'large', label: 'Large' },
                    { id: 'xl', label: 'Extra Large' },
                  ] as { id: FontScale; label: string }[]
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onUpdateSettings({ fontSize: sz.id })}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      settings.fontSize === sz.id
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Keyboard Shortcuts & Test Preferences */}
          <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Keyboard Shortcuts &amp; Test Defaults
            </h2>

            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-medium text-slate-900 dark:text-white">
                  Custom App Shortcuts (Alt + Key)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Disable if using assistive technology shortcuts that conflict with Alt+1..6, Alt+V, or Alt+B.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.customShortcutsEnabled}
                onClick={() =>
                  onUpdateSettings({
                    customShortcutsEnabled: !settings.customShortcutsEnabled,
                  })
                }
                className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
                  settings.customShortcutsEnabled
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {settings.customShortcutsEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {settings.customShortcutsEnabled && (
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <div>
                  <strong>Navigation:</strong> Alt+1 Home · Alt+2 Practice · Alt+3 Typing Test · Alt+4 Games · Alt+5 Progress · Alt+6 Settings
                </div>
                <div>
                  <strong>Audio:</strong> Alt+V Toggle Voice · Alt+B Toggle Blind User Mode
                </div>
              </div>
            )}

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-slate-800 dark:text-slate-100">
                Default Typing Test Duration
              </span>
              <select
                value={settings.defaultTestDurationSec}
                onChange={(e) =>
                  onUpdateSettings({ defaultTestDurationSec: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value={60}>1 Minute</option>
                <option value={120}>2 Minutes</option>
                <option value={180}>3 Minutes</option>
                <option value={300}>5 Minutes</option>
                <option value={600}>10 Minutes</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
              <span className="text-slate-800 dark:text-slate-100 font-medium">
                Enable Word-by-Word Voice Reading by default
              </span>
              <input
                type="checkbox"
                checked={settings.testWordVoiceDefault}
                onChange={(e) =>
                  onUpdateSettings({ testWordVoiceDefault: e.target.checked })
                }
                className="rounded accent-indigo-600 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
              <span className="text-slate-800 dark:text-slate-100 font-medium">
                Speak word corrections during Typing Test
              </span>
              <input
                type="checkbox"
                checked={settings.testSpeakMistakes}
                onChange={(e) =>
                  onUpdateSettings({ testSpeakMistakes: e.target.checked })
                }
                className="rounded accent-indigo-600 w-4 h-4"
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};
