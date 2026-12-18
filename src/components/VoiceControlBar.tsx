import React from 'react';
import { Volume2, VolumeX, RotateCcw, Square, AlertCircle } from 'lucide-react';
import { SpeechAvailability } from '../services/speechService';

interface VoiceControlBarProps {
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  speechRate: number;
  onChangeRate: (rate: number) => void;
  voiceURI: string;
  onChangeVoiceURI: (uri: string) => void;
  availability: SpeechAvailability;
  onRepeat?: () => void;
  repeatLabel?: string;
  onStopSpeech?: () => void;
  extraActions?: React.ReactNode;
  compact?: boolean;
}

export const VoiceControlBar: React.FC<VoiceControlBarProps> = ({
  voiceEnabled,
  onToggleVoice,
  speechRate,
  onChangeRate,
  voiceURI,
  onChangeVoiceURI,
  availability,
  onRepeat,
  repeatLabel = 'Repeat',
  onStopSpeech,
  extraActions,
  compact = false,
}) => {
  const speechReady = availability.supported && availability.hasVoices;

  return (
    <div
      className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3"
      role="region"
      aria-label="Voice guidance controls"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={voiceEnabled}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              voiceEnabled
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" aria-hidden="true" /> : <VolumeX className="w-4 h-4" aria-hidden="true" />}
            <span>{voiceEnabled ? 'Voice: ON' : 'Voice: OFF'}</span>
          </button>

          {onRepeat && (
            <button
              type="button"
              onClick={onRepeat}
              disabled={!voiceEnabled || !speechReady}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{repeatLabel}</span>
            </button>
          )}

          {onStopSpeech && (
            <button
              type="button"
              onClick={onStopSpeech}
              disabled={!speechReady}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Stop spoken audio"
            >
              <Square className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Stop Audio</span>
            </button>
          )}

          {extraActions}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <span className="font-medium whitespace-nowrap tabular-nums">
              Speed: {speechRate.toFixed(1)}x
            </span>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={speechRate}
              onChange={(e) => onChangeRate(parseFloat(e.target.value))}
              aria-label="Speech speed"
              className="w-24 accent-indigo-600 cursor-pointer"
            />
          </label>

          {!compact && speechReady && (
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <span className="font-medium whitespace-nowrap">Voice:</span>
              <select
                value={voiceURI}
                onChange={(e) => onChangeVoiceURI(e.target.value)}
                aria-label="Select speech voice"
                className="max-w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="">System Default</option>
                {availability.voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {!speechReady && availability.fallbackMessage && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{availability.fallbackMessage}</span>
        </div>
      )}
    </div>
  );
};
