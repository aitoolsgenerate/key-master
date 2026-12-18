import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, EyeOff, Eye } from 'lucide-react';
import { speechService, formatCharForSpeech } from '../../services/speechService';
import { soundService } from '../../services/soundService';
import { KeyboardVisualizer } from '../KeyboardVisualizer';
import {
  GAME_WORDS_EASY,
  GAME_WORDS_MEDIUM,
  GameCommonProps,
  NUMBER_SYMBOL_CHALLENGES,
} from './sharedGameData';

/* -------------------------------------------------------------------------- */
/* GAME 5: LETTER HUNTER                                                      */
/* -------------------------------------------------------------------------- */

const HUNTER_KEYS = 'abcdefghijklmnopqrstuvwxyz'.split('');

export const LetterHunterGame: React.FC<GameCommonProps> = ({
  settings,
  voiceEnabled,
  highScore,
  onFinishGame,
}) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'finished'>('idle');
  const [targetLetter, setTargetLetter] = useState<string>('f');
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [hits, setHits] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(45);
  const [lastPressed, setLastPressed] = useState<string | null>(null);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);

  const arenaRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<number>(0);
  scoreRef.current = score;

  const speak = (text: string) => {
    if (!voiceEnabled) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const pickLetter = (exclude?: string) => {
    let candidate = HUNTER_KEYS[Math.floor(Math.random() * HUNTER_KEYS.length)];
    while (candidate === exclude) {
      candidate = HUNTER_KEYS[Math.floor(Math.random() * HUNTER_KEYS.length)];
    }
    return candidate;
  };

  const startGame = () => {
    speechService.cancel();
    const first = pickLetter();
    setTargetLetter(first);
    setScore(0);
    setStreak(0);
    setHits(0);
    setAttempts(0);
    setTimeLeft(45);
    setLastPressed(null);
    setLastCorrect(null);
    setStatus('playing');
    speak(`Letter Hunter. Find and press ${first}`);
    setTimeout(() => arenaRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('finished');
          onFinishGame(scoreRef.current, 45);
          soundService.playComplete(settings.soundEffectsEnabled);
          speak(`Time up! Final score ${scoreRef.current}.`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (status !== 'playing') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    e.preventDefault();

    const pressed = e.key.toLowerCase();
    setAttempts((p) => p + 1);
    setLastPressed(pressed);

    if (pressed === targetLetter) {
      soundService.playCorrect(settings.soundEffectsEnabled);
      const nextStreak = streak + 1;
      const gained = 10 + Math.min(20, nextStreak * 2);
      setStreak(nextStreak);
      setHits((p) => p + 1);
      setScore((p) => p + gained);
      setLastCorrect(true);

      const nextChar = pickLetter(targetLetter);
      setTargetLetter(nextChar);
      speak(`Correct. Find ${nextChar}`);
    } else {
      soundService.playError(settings.soundEffectsEnabled);
      setStreak(0);
      setLastCorrect(false);
      speak(`Incorrect, pressed ${formatCharForSpeech(pressed)}. Find ${targetLetter}`);
    }
  };

  const accuracy = attempts === 0 ? 100 : Math.round((hits / attempts) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Identify the requested letter on the highlighted keyboard and strike it quickly.
        </p>
        <div className="flex items-center gap-2">
          {(status === 'idle' || status === 'finished') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'finished' ? 'Play Again' : 'Start Game'}</span>
            </button>
          )}
          {status === 'playing' && (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}
          {status === 'paused' && (
            <button
              type="button"
              onClick={() => {
                setStatus('playing');
                setTimeout(() => arenaRef.current?.focus(), 40);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Resume</span>
            </button>
          )}
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Time</div>
          <div className="font-mono-typing text-lg font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
            {timeLeft}s
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{score}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Streak</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{streak}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy · Best</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">
            {accuracy}% · {Math.max(highScore, score)}
          </div>
        </div>
      </div>

      <div
        ref={arenaRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label={`Letter Hunter target: ${targetLetter}. Focus here and press the matching key.`}
        className="rounded-xl border-2 border-indigo-300 dark:border-indigo-700 bg-slate-50 dark:bg-slate-950 p-6 text-center space-y-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {status === 'playing'
            ? 'Find and press this key on your keyboard'
            : status === 'finished'
            ? `Final Score: ${score}`
            : 'Click Start Game to begin hunting letters'}
        </div>
        <div className="font-mono-typing text-6xl font-bold text-indigo-700 dark:text-indigo-300 uppercase">
          {targetLetter}
        </div>
      </div>

      <KeyboardVisualizer
        targetChar={status === 'playing' ? targetLetter : null}
        lastPressedKey={lastPressed}
        lastKeyCorrect={lastCorrect}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* GAME 7: NUMBER MASTER                                                      */
/* -------------------------------------------------------------------------- */

export const NumberMasterGame: React.FC<GameCommonProps> = ({
  settings,
  voiceEnabled,
  highScore,
  onFinishGame,
}) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'finished'>('idle');
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [typed, setTyped] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [challenges, setChallenges] = useState(NUMBER_SYMBOL_CHALLENGES);

  const inputRef = useRef<HTMLInputElement>(null);
  const scoreRef = useRef<number>(0);
  scoreRef.current = score;

  const currentChallenge = challenges[roundIdx % challenges.length];

  const speak = (text: string) => {
    if (!voiceEnabled) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const startGame = () => {
    speechService.cancel();
    const shuffled = [...NUMBER_SYMBOL_CHALLENGES].sort(() => Math.random() - 0.5);
    setChallenges(shuffled);
    setRoundIdx(0);
    setTyped('');
    setScore(0);
    setTimeLeft(60);
    setStatus('playing');
    speak(`Number Master started. ${shuffled[0].category}: ${shuffled[0].prompt}`);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('finished');
          onFinishGame(scoreRef.current, 60);
          soundService.playComplete(settings.soundEffectsEnabled);
          speak(`Number Master finished! Final score ${scoreRef.current}.`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status !== 'playing') return;
    const nextVal = e.target.value;
    if (nextVal.length > typed.length) {
      const idx = nextVal.length - 1;
      if (nextVal[idx] === currentChallenge.prompt[idx]) {
        soundService.playCorrect(settings.soundEffectsEnabled);
      } else {
        soundService.playError(settings.soundEffectsEnabled);
      }
    }
    setTyped(nextVal);

    if (nextVal === currentChallenge.prompt) {
      const nextScore = score + currentChallenge.prompt.length * 15;
      setScore(nextScore);
      const nextRound = roundIdx + 1;
      setRoundIdx(nextRound);
      setTyped('');
      const nextChallenge = challenges[nextRound % challenges.length];
      speak(`Correct! Next ${nextChallenge.category}: ${nextChallenge.prompt}`);
    }
  };

  const nextTargetChar =
    status === 'playing'
      ? currentChallenge.prompt[typed.length] || null
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Practice number rows, prices, dates, and Shift + Symbol combinations in 60 seconds.
        </p>
        <div className="flex items-center gap-2">
          {(status === 'idle' || status === 'finished') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'finished' ? 'Play Again' : 'Start Game'}</span>
            </button>
          )}
          {status === 'playing' && (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}
          {status === 'paused' && (
            <button
              type="button"
              onClick={() => {
                setStatus('playing');
                setTimeout(() => inputRef.current?.focus(), 40);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Resume</span>
            </button>
          )}
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Time</div>
          <div className="font-mono-typing text-lg font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
            {timeLeft}s
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{score}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Completed</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{roundIdx}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Best</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{Math.max(highScore, score)}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-center space-y-3">
        <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          {currentChallenge.category}
        </div>
        <div className="font-mono-typing text-3xl sm:text-4xl font-bold tracking-wider">
          {currentChallenge.prompt.split('').map((ch, idx) => {
            const typedCh = typed[idx];
            if (typedCh === undefined) {
              return <span key={idx} className="text-slate-700 dark:text-slate-300">{ch}</span>;
            }
            if (typedCh === ch) {
              return <span key={idx} className="text-emerald-600 dark:text-emerald-400">{ch}</span>;
            }
            return (
              <span key={idx} className="text-rose-600 dark:text-rose-400 underline">
                {ch}
              </span>
            );
          })}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={handleChange}
          disabled={status !== 'playing'}
          aria-label="Type the number or symbol combination"
          placeholder={status === 'playing' ? 'Type exact characters...' : 'Press Start Game'}
          autoComplete="off"
          spellCheck={false}
          className="max-w-md w-full mx-auto rounded-lg border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 px-4 py-3 font-mono-typing text-lg text-center"
        />
      </div>

      <KeyboardVisualizer targetChar={nextTargetChar} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* GAME 8: BLIND TYPING CHALLENGE (AUDIO-FIRST ACCESSIBLE GAME)               */
/* -------------------------------------------------------------------------- */

export const BlindTypingChallengeGame: React.FC<GameCommonProps> = ({
  settings,
  voiceEnabled,
  speechAvailability,
  highScore,
  onFinishGame,
}) => {
  const [challengeMode, setChallengeMode] = useState<'letters' | 'words'>('words');
  const [screenCurtain, setScreenCurtain] = useState<boolean>(false);
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'finished'>('idle');
  const [target, setTarget] = useState<string>('anchor');
  const [typed, setTyped] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [round, setRound] = useState<number>(1);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Press Start Audio Game to hear your first target.'
  );

  const totalRounds = 10;
  const inputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef<number>(Date.now());

  const speakAlways = (text: string) => {
    if (!voiceEnabled && !settings.blindUserMode) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const pickTarget = (mode: 'letters' | 'words'): string => {
    if (mode === 'letters') {
      const letters = 'abcdefghijklmnopqrstuvwxyz';
      return letters[Math.floor(Math.random() * letters.length)];
    }
    const pool = [...GAME_WORDS_EASY, ...GAME_WORDS_MEDIUM];
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const announceTarget = (val: string, roundNum: number) => {
    if (challengeMode === 'letters') {
      speakAlways(`Round ${roundNum} of ${totalRounds}. Type letter ${formatCharForSpeech(val)}`);
    } else {
      speakAlways(`Round ${roundNum} of ${totalRounds}. Type word: ${val}`);
    }
  };

  const startGame = () => {
    speechService.cancel();
    const first = pickTarget(challengeMode);
    setTarget(first);
    setTyped('');
    setScore(0);
    setRound(1);
    setCorrectCount(0);
    startedAtRef.current = Date.now();
    setStatus('playing');
    setStatusMessage(
      `Round 1 of ${totalRounds}. Target ready. Type your answer and press Enter (or type letter directly in Letter mode).`
    );
    announceTarget(first, 1);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const advanceRound = (wasCorrect: boolean, nextScore: number, nextCorrect: number) => {
    if (round >= totalRounds) {
      setStatus('finished');
      const dur = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      onFinishGame(nextScore, dur);
      soundService.playComplete(settings.soundEffectsEnabled);
      const summary = `Challenge complete! You got ${nextCorrect} out of ${totalRounds} correct. Final score ${nextScore}.`;
      setStatusMessage(summary);
      speakAlways(summary);
      return;
    }

    const nextRound = round + 1;
    const nextTarget = pickTarget(challengeMode);
    setRound(nextRound);
    setTarget(nextTarget);
    setTyped('');
    const prefix = wasCorrect ? 'Correct!' : `Incorrect, expected ${target}.`;
    setStatusMessage(`${prefix} Round ${nextRound} of ${totalRounds}.`);
    speakAlways(
      `${prefix} Round ${nextRound}. ${
        challengeMode === 'letters'
          ? `Type letter ${formatCharForSpeech(nextTarget)}`
          : `Type word: ${nextTarget}`
      }`
    );
  };

  const handleSubmitWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'playing') return;
    const attempt = typed.trim();
    if (!attempt) {
      announceTarget(target, round);
      return;
    }

    const isMatch = attempt.toLowerCase() === target.toLowerCase();
    if (isMatch) {
      soundService.playCorrect(settings.soundEffectsEnabled);
      const nextScore = score + target.length * 20;
      const nextCorrect = correctCount + 1;
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      advanceRound(true, nextScore, nextCorrect);
    } else {
      soundService.playError(settings.soundEffectsEnabled);
      advanceRound(false, score, correctCount);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status !== 'playing') return;
    const val = e.target.value;

    if (challengeMode === 'letters' && val.length > 0) {
      const ch = val.slice(-1).toLowerCase();
      const isMatch = ch === target.toLowerCase();
      if (isMatch) {
        soundService.playCorrect(settings.soundEffectsEnabled);
        const nextScore = score + 25;
        const nextCorrect = correctCount + 1;
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        advanceRound(true, nextScore, nextCorrect);
      } else {
        soundService.playError(settings.soundEffectsEnabled);
        advanceRound(false, score, correctCount);
      }
      return;
    }

    setTyped(val);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Audio Mode:
          </span>
          <button
            type="button"
            disabled={status === 'playing' || status === 'paused'}
            onClick={() => setChallengeMode('letters')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              challengeMode === 'letters'
                ? 'bg-purple-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            Spoken Letters
          </button>
          <button
            type="button"
            disabled={status === 'playing' || status === 'paused'}
            onClick={() => setChallengeMode('words')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              challengeMode === 'words'
                ? 'bg-purple-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            Spoken Words
          </button>

          <button
            type="button"
            onClick={() => setScreenCurtain((p) => !p)}
            aria-pressed={screenCurtain}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {screenCurtain ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{screenCurtain ? 'Visual Prompt Hidden' : 'Hide Visual Prompt'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {(status === 'idle' || status === 'finished') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'finished' ? 'Play Again' : 'Start Audio Game'}</span>
            </button>
          )}
          {status === 'playing' && (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}
          {status === 'paused' && (
            <button
              type="button"
              onClick={() => {
                setStatus('playing');
                announceTarget(target, round);
                setTimeout(() => inputRef.current?.focus(), 40);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Resume</span>
            </button>
          )}
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Round</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">
            {round}/{totalRounds}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Correct</div>
          <div className="font-mono-typing text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {correctCount}
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{score}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Best</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{Math.max(highScore, score)}</div>
        </div>
      </div>

      <form
        onSubmit={handleSubmitWord}
        className="rounded-xl border-2 border-purple-400 dark:border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 p-6 space-y-4"
      >
        <div className="text-center space-y-1">
          <div className="text-xs font-semibold text-purple-800 dark:text-purple-200">
            Audio-Guided Blind Typing Challenge
          </div>
          {!screenCurtain ? (
            <div className="font-mono-typing text-2xl font-bold text-slate-900 dark:text-white">
              {status === 'playing'
                ? target
                : status === 'finished'
                ? `Complete: ${correctCount}/${totalRounds}`
                : 'Ready for Audio Prompt'}
            </div>
          ) : (
            <div className="text-base font-medium text-purple-900 dark:text-purple-200">
              Visual prompt hidden (Audio-only mode active)
            </div>
          )}
          {!speechAvailability.hasVoices && (
            <p className="text-xs text-amber-800 dark:text-amber-300">
              No browser TTS voices detected—screen reader ARIA live announcements remain active below.
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
          <label htmlFor="blind-game-input" className="sr-only">
            Type the spoken {challengeMode === 'letters' ? 'letter' : 'word'}
          </label>
          <input
            ref={inputRef}
            id="blind-game-input"
            type="text"
            value={typed}
            onChange={handleInputChange}
            disabled={status !== 'playing'}
            placeholder={
              challengeMode === 'letters'
                ? 'Press spoken letter...'
                : 'Type spoken word & press Enter...'
            }
            autoComplete="off"
            spellCheck={false}
            className="flex-1 rounded-lg border-2 border-purple-400 dark:border-purple-600 bg-white dark:bg-slate-950 px-4 py-3 font-mono-typing text-lg text-center"
          />

          {challengeMode === 'words' && (
            <button
              type="submit"
              disabled={status !== 'playing'}
              className="px-4 py-3 rounded-lg bg-purple-700 text-white font-semibold text-sm hover:bg-purple-800 disabled:opacity-50 cursor-pointer"
            >
              Submit Word
            </button>
          )}

          <button
            type="button"
            onClick={() => announceTarget(target, round)}
            disabled={status !== 'playing'}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-900 text-sm font-medium disabled:opacity-50 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Repeat</span>
          </button>
        </div>
      </form>

      <div
        role="status"
        aria-live="assertive"
        className="rounded-lg bg-slate-100 dark:bg-slate-800/70 px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-100"
      >
        {statusMessage}
      </div>
    </div>
  );
};
