import React, { useState } from 'react';
import { Trophy } from 'lucide-react';
import { GameId, SpeedLeaderboardEntry, UserProgress, UserSettings } from '../types/typing';
import { SpeechAvailability, speechService } from '../services/speechService';
import { VoiceControlBar } from './VoiceControlBar';
import { GAME_CATALOG } from './games/sharedGameData';
import { FallingLettersGame, FallingWordsGame } from './games/FallingGames';
import {
  SentenceChallengeGame,
  SpeedTypingGame,
  WordChallengeGame,
} from './games/WordAndSpeedGames';
import {
  BlindTypingChallengeGame,
  LetterHunterGame,
  NumberMasterGame,
} from './games/SkillAndBlindGames';

interface GamesSectionProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  progress: UserProgress;
  speechAvailability: SpeechAvailability;
  onRecordGame: (
    gameId: GameId,
    score: number,
    durationSec: number,
    speedEntry?: SpeedLeaderboardEntry
  ) => void;
}

export const GamesSection: React.FC<GamesSectionProps> = ({
  settings,
  onUpdateSettings,
  progress,
  speechAvailability,
  onRecordGame,
}) => {
  const [selectedGame, setSelectedGame] = useState<GameId>(
    settings.blindUserMode ? 'blind-typing' : 'falling-letters'
  );
  const [gamesVoiceEnabled, setGamesVoiceEnabled] = useState<boolean>(
    settings.voiceEnabled || settings.blindUserMode
  );

  const activeMeta =
    GAME_CATALOG.find((g) => g.id === selectedGame) || GAME_CATALOG[0];

  const handleFinish = (
    score: number,
    durationSec: number,
    extra?: { wpm: number; accuracy: number; wordsCompleted: number }
  ) => {
    const speedEntry: SpeedLeaderboardEntry | undefined = extra
      ? {
          id: `speed-${Date.now()}`,
          date: new Date().toISOString(),
          wpm: extra.wpm,
          accuracy: extra.accuracy,
          wordsCompleted: extra.wordsCompleted,
        }
      : undefined;

    onRecordGame(selectedGame, score, durationSec, speedEntry);
  };

  return (
    <section aria-labelledby="games-heading" className="space-y-6">
      <div>
        <h1
          id="games-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
        >
          Typing Games Arcade
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          8 interactive games designed to sharpen speed, accuracy, number mastery, and audio-guided typing.
        </p>
      </div>

      {/* Independent Games Voice Control */}
      <VoiceControlBar
        voiceEnabled={gamesVoiceEnabled}
        onToggleVoice={() => {
          const next = !gamesVoiceEnabled;
          setGamesVoiceEnabled(next);
          if (!next) speechService.cancel();
        }}
        speechRate={settings.speechRate}
        onChangeRate={(rate) => onUpdateSettings({ speechRate: rate })}
        voiceURI={settings.voiceURI}
        onChangeVoiceURI={(uri) => onUpdateSettings({ voiceURI: uri })}
        availability={speechAvailability}
        onStopSpeech={() => speechService.cancel()}
        compact
      />

      {/* 8-Game Selector Grid */}
      <div
        role="tablist"
        aria-label="Choose a typing game"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {GAME_CATALOG.map((game) => {
          const isSelected = selectedGame === game.id;
          const best = progress.gameHighScores[game.id] || 0;
          return (
            <button
              key={game.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                speechService.cancel();
                setSelectedGame(game.id);
              }}
              className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'hc-surface bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-indigo-300 dark:hover:border-indigo-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-base">{game.title}</span>
                {best > 0 && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-mono-typing tabular-nums ${
                      isSelected
                        ? 'text-indigo-100'
                        : 'text-indigo-700 dark:text-indigo-300'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                    {best}
                  </span>
                )}
              </div>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isSelected
                    ? 'text-indigo-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {game.subtitle}
              </p>
              <div
                className={`mt-2 text-[11px] font-medium ${
                  isSelected
                    ? 'text-indigo-200'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {game.badgeText}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Game Stage */}
      <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="mb-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {activeMeta.title}
          </h2>
          <span className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
            Personal Best: <strong className="text-slate-900 dark:text-white">{progress.gameHighScores[selectedGame] || 0}</strong>
          </span>
        </div>

        {selectedGame === 'falling-letters' && (
          <FallingLettersGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['falling-letters'] || 0}
            onFinishGame={handleFinish}
          />
        )}
        {selectedGame === 'falling-words' && (
          <FallingWordsGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['falling-words'] || 0}
            onFinishGame={handleFinish}
          />
        )}
        {selectedGame === 'word-challenge' && (
          <WordChallengeGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['word-challenge'] || 0}
            onFinishGame={handleFinish}
          />
        )}
        {selectedGame === 'speed-typing' && (
          <SpeedTypingGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['speed-typing'] || 0}
            leaderboard={progress.speedLeaderboard}
            onFinishGame={handleFinish}
          />
        )}
        {selectedGame === 'letter-hunter' && (
          <LetterHunterGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['letter-hunter'] || 0}
            onFinishGame={handleFinish}
          />
        )}
        {selectedGame === 'sentence-challenge' && (
          <SentenceChallengeGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['sentence-challenge'] || 0}
            onFinishGame={handleFinish}
          />
        )}
        {selectedGame === 'number-master' && (
          <NumberMasterGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['number-master'] || 0}
            onFinishGame={handleFinish}
          />
        )}
        {selectedGame === 'blind-typing' && (
          <BlindTypingChallengeGame
            settings={settings}
            voiceEnabled={gamesVoiceEnabled}
            speechAvailability={speechAvailability}
            highScore={progress.gameHighScores['blind-typing'] || 0}
            onFinishGame={handleFinish}
          />
        )}
      </div>
    </section>
  );
};
