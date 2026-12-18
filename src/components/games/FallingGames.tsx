import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Heart } from 'lucide-react';
import { speechService, formatCharForSpeech } from '../../services/speechService';
import { soundService } from '../../services/soundService';
import {
  GAME_WORDS_EASY,
  GAME_WORDS_HARD,
  GAME_WORDS_MEDIUM,
  GameCommonProps,
} from './sharedGameData';

/* -------------------------------------------------------------------------- */
/* GAME 1: FALLING LETTERS                                                    */
/* -------------------------------------------------------------------------- */

interface FallingLetterItem {
  id: number;
  char: string;
  xPercent: number;
  yPercent: number;
  speed: number;
}

type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

const LETTER_POOLS: Record<DifficultyLevel, string> = {
  beginner: 'asdfjkl;gh',
  intermediate: 'abcdefghijklmnopqrstuvwxyz',
  advanced: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
};

export const FallingLettersGame: React.FC<GameCommonProps> = ({
  settings,
  voiceEnabled,
  highScore,
  onFinishGame,
}) => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner');
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'gameover'>('idle');
  const [letters, setLetters] = useState<FallingLetterItem[]>([]);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(5);
  const [level, setLevel] = useState<number>(1);
  const [lastFeedback, setLastFeedback] = useState<string>('Press Start Game to begin.');

  const nextIdRef = useRef<number>(1);
  const startedAtRef = useRef<number>(Date.now());
  const scoreRef = useRef<number>(0);
  const levelRef = useRef<number>(1);
  const livesRef = useRef<number>(5);
  const arenaRef = useRef<HTMLDivElement>(null);

  scoreRef.current = score;
  levelRef.current = level;
  livesRef.current = lives;

  const speak = (text: string) => {
    if (!voiceEnabled) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const spawnLetter = (lvl: number, diff: DifficultyLevel): FallingLetterItem => {
    const pool = LETTER_POOLS[diff];
    const char = pool[Math.floor(Math.random() * pool.length)];
    const baseSpeed = diff === 'beginner' ? 11 : diff === 'intermediate' ? 15 : 19;
    return {
      id: nextIdRef.current++,
      char,
      xPercent: 8 + Math.random() * 82,
      yPercent: 4,
      speed: baseSpeed + (lvl - 1) * 2.5,
    };
  };

  const startGame = () => {
    speechService.cancel();
    const first = spawnLetter(1, difficulty);
    setLetters([first]);
    setScore(0);
    setLives(5);
    setLevel(1);
    startedAtRef.current = Date.now();
    setStatus('playing');
    setLastFeedback(`Target falling: ${formatCharForSpeech(first.char)}`);
    speak(`Falling Letters started. Type ${formatCharForSpeech(first.char)}`);
    setTimeout(() => arenaRef.current?.focus(), 40);
  };

  // Animation loop
  useEffect(() => {
    if (status !== 'playing') return;

    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const spawnInterval = Math.max(0.95, 2.3 - (levelRef.current - 1) * 0.18);
      spawnAccumulator += dt;

      let missedCount = 0;
      let newSpawn: FallingLetterItem | null = null;

      if (spawnAccumulator >= spawnInterval) {
        spawnAccumulator = 0;
        newSpawn = spawnLetter(levelRef.current, difficulty);
      }

      setLetters((prev) => {
        const updated: FallingLetterItem[] = [];
        for (const item of prev) {
          const nextY = item.yPercent + item.speed * dt;
          if (nextY >= 92) {
            missedCount++;
          } else {
            updated.push({ ...item, yPercent: nextY });
          }
        }
        if (newSpawn && updated.length < 7) {
          updated.push(newSpawn);
        }
        return updated;
      });

      if (newSpawn) {
        speak(formatCharForSpeech(newSpawn.char));
      }

      if (missedCount > 0) {
        soundService.playError(settings.soundEffectsEnabled);
        setLives((prevLives) => {
          const nextLives = Math.max(0, prevLives - missedCount);
          if (nextLives === 0) {
            setStatus('gameover');
            const dur = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
            onFinishGame(scoreRef.current, dur);
            speak(`Game over! Final score ${scoreRef.current}.`);
          }
          return nextLives;
        });
      }
    };

    const intervalId = window.setInterval(() => tick(performance.now()), 50);
    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, difficulty]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (status !== 'playing') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    e.preventDefault();

    const targetIdx = letters.findIndex((l) => l.char === e.key);
    if (targetIdx !== -1) {
      const hit = letters[targetIdx];
      soundService.playCorrect(settings.soundEffectsEnabled);
      const remaining = letters.filter((l) => l.id !== hit.id);
      setLetters(remaining);
      const nextScore = score + 10 * level;
      setScore(nextScore);
      const nextLevel = Math.floor(nextScore / 100) + 1;
      if (nextLevel > level) {
        setLevel(nextLevel);
        speak(`Level ${nextLevel}!`);
      }
      setLastFeedback(`Hit ${formatCharForSpeech(hit.char)}! +${10 * level} points.`);
    } else {
      soundService.playError(settings.soundEffectsEnabled);
      setLastFeedback(`Missed key ${formatCharForSpeech(e.key)}.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Difficulty:
          </span>
          {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map((d) => (
            <button
              key={d}
              type="button"
              disabled={status === 'playing' || status === 'paused'}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize disabled:opacity-50 cursor-pointer ${
                difficulty === d
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {(status === 'idle' || status === 'gameover') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'gameover' ? 'Play Again' : 'Start Game'}</span>
            </button>
          )}
          {status === 'playing' && (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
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

      {/* HUD */}
      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{score}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Level</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{level}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Lives</div>
          <div className="font-mono-typing text-lg font-bold flex items-center gap-1 text-rose-600 dark:text-rose-400 tabular-nums">
            <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>{lives}/5</span>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Best</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{Math.max(highScore, score)}</div>
        </div>
      </div>

      {/* Play Arena */}
      <div
        ref={arenaRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="Falling Letters play area. Focus here and press matching keys on your keyboard."
        className="relative h-80 rounded-xl border-2 border-indigo-300 dark:border-indigo-700 bg-slate-950 text-white overflow-hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        {letters.map((item) => (
          <div
            key={item.id}
            style={{ left: `${item.xPercent}%`, top: `${item.yPercent}%` }}
            className="absolute -translate-x-1/2 w-11 h-11 rounded-lg bg-indigo-600 border border-indigo-300 flex items-center justify-center font-mono-typing text-xl font-bold shadow-md"
          >
            {item.char}
          </div>
        ))}

        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-6 text-center">
            <p className="text-lg font-semibold">Click Start Game and type each falling letter before it reaches the bottom.</p>
          </div>
        )}

        {status === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-6 text-center">
            <p className="text-xl font-bold">Game Paused</p>
          </div>
        )}

        {status === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center space-y-2">
            <p className="text-2xl font-bold text-white">Game Over</p>
            <p className="text-indigo-200 tabular-nums">Final Score: {score} · Level {level}</p>
          </div>
        )}
      </div>

      <div role="status" aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">
        {lastFeedback}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* GAME 2: FALLING WORDS                                                      */
/* -------------------------------------------------------------------------- */

interface FallingWordItem {
  id: number;
  word: string;
  xPercent: number;
  yPercent: number;
  speed: number;
}

export const FallingWordsGame: React.FC<GameCommonProps> = ({
  settings,
  voiceEnabled,
  highScore,
  onFinishGame,
}) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'gameover'>('idle');
  const [words, setWords] = useState<FallingWordItem[]>([]);
  const [typedInput, setTypedInput] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(5);
  const [level, setLevel] = useState<number>(1);

  const nextIdRef = useRef<number>(1);
  const startedAtRef = useRef<number>(Date.now());
  const scoreRef = useRef<number>(0);
  const levelRef = useRef<number>(1);
  const inputRef = useRef<HTMLInputElement>(null);

  scoreRef.current = score;
  levelRef.current = level;

  const speak = (text: string) => {
    if (!voiceEnabled) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const pickWordForLevel = (lvl: number): string => {
    if (lvl <= 2) {
      return GAME_WORDS_EASY[Math.floor(Math.random() * GAME_WORDS_EASY.length)];
    }
    if (lvl <= 4) {
      return GAME_WORDS_MEDIUM[Math.floor(Math.random() * GAME_WORDS_MEDIUM.length)];
    }
    return GAME_WORDS_HARD[Math.floor(Math.random() * GAME_WORDS_HARD.length)];
  };

  const spawnWord = (lvl: number): FallingWordItem => {
    const word = pickWordForLevel(lvl);
    return {
      id: nextIdRef.current++,
      word,
      xPercent: 14 + Math.random() * 70,
      yPercent: 4,
      speed: 7 + (lvl - 1) * 1.4,
    };
  };

  const startGame = () => {
    speechService.cancel();
    const first = spawnWord(1);
    setWords([first]);
    setTypedInput('');
    setScore(0);
    setLives(5);
    setLevel(1);
    startedAtRef.current = Date.now();
    setStatus('playing');
    speak(`Falling Words started. ${first.word}`);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return;

    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const spawnInterval = Math.max(1.8, 3.4 - (levelRef.current - 1) * 0.2);
      spawnAccumulator += dt;

      let missed = 0;
      let spawned: FallingWordItem | null = null;
      if (spawnAccumulator >= spawnInterval) {
        spawnAccumulator = 0;
        spawned = spawnWord(levelRef.current);
      }

      setWords((prev) => {
        const next: FallingWordItem[] = [];
        for (const item of prev) {
          const nextY = item.yPercent + item.speed * dt;
          if (nextY >= 90) {
            missed++;
          } else {
            next.push({ ...item, yPercent: nextY });
          }
        }
        if (spawned && next.length < 5) {
          next.push(spawned);
        }
        return next;
      });

      if (spawned) {
        speak(spawned.word);
      }

      if (missed > 0) {
        soundService.playError(settings.soundEffectsEnabled);
        setLives((prev) => {
          const next = Math.max(0, prev - missed);
          if (next === 0) {
            setStatus('gameover');
            const dur = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
            onFinishGame(scoreRef.current, dur);
            speak(`Game over! Final score ${scoreRef.current}.`);
          }
          return next;
        });
      }
    }, 50);

    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status !== 'playing') return;
    const val = e.target.value.trim();
    setTypedInput(e.target.value);

    const matched = words.find((w) => w.word === val);
    if (matched) {
      soundService.playCorrect(settings.soundEffectsEnabled);
      const remaining = words.filter((w) => w.id !== matched.id);
      setWords(remaining);
      setTypedInput('');
      const gained = matched.word.length * 10 * level;
      const nextScore = score + gained;
      setScore(nextScore);
      const nextLevel = Math.floor(nextScore / 350) + 1;
      if (nextLevel > level) {
        setLevel(nextLevel);
      }
      if (remaining[0]) {
        speak(`Cleared! Next: ${remaining[0].word}`);
      } else {
        speak('Cleared!');
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Type any falling word completely to clear it before it reaches the bottom.
        </p>
        <div className="flex items-center gap-2">
          {(status === 'idle' || status === 'gameover') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'gameover' ? 'Play Again' : 'Start Game'}</span>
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
          <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{score}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Level</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{level}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Lives</div>
          <div className="font-mono-typing text-lg font-bold flex items-center gap-1 text-rose-600 dark:text-rose-400 tabular-nums">
            <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>{lives}/5</span>
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Best</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{Math.max(highScore, score)}</div>
        </div>
      </div>

      <div className="relative h-72 rounded-xl border-2 border-indigo-300 dark:border-indigo-700 bg-slate-950 text-white overflow-hidden">
        {words.map((item) => {
          const cleanInput = typedInput.trim();
          const isMatchStart = cleanInput.length > 0 && item.word.startsWith(cleanInput);
          return (
            <div
              key={item.id}
              style={{ left: `${item.xPercent}%`, top: `${item.yPercent}%` }}
              className={`absolute -translate-x-1/2 px-3 py-1.5 rounded-lg border font-mono-typing text-base font-semibold shadow ${
                isMatchStart
                  ? 'bg-emerald-700 border-emerald-300 text-white'
                  : 'bg-indigo-700 border-indigo-300 text-white'
              }`}
            >
              {isMatchStart ? (
                <>
                  <span className="underline">{cleanInput}</span>
                  <span>{item.word.slice(cleanInput.length)}</span>
                </>
              ) : (
                item.word
              )}
            </div>
          );
        })}

        {status !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-6 text-center">
            <p className="text-xl font-bold">
              {status === 'idle'
                ? 'Press Start Game to drop words'
                : status === 'paused'
                ? 'Paused'
                : `Game Over · Score: ${score}`}
            </p>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="falling-words-input" className="sr-only">
          Type falling words here
        </label>
        <input
          ref={inputRef}
          id="falling-words-input"
          type="text"
          value={typedInput}
          onChange={handleInputChange}
          disabled={status !== 'playing'}
          placeholder="Type the falling word here..."
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-lg border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-950 px-4 py-3 font-mono-typing text-base text-slate-900 dark:text-white"
        />
      </div>
    </div>
  );
};
