import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2 } from 'lucide-react';
import { speechService } from '../../services/speechService';
import { soundService } from '../../services/soundService';
import { SpeedLeaderboardEntry } from '../../types/typing';
import {
  GAME_SENTENCES_BY_LEVEL,
  GAME_WORDS_EASY,
  GAME_WORDS_HARD,
  GAME_WORDS_MEDIUM,
  GameCommonProps,
} from './sharedGameData';

/* -------------------------------------------------------------------------- */
/* GAME 3: WORD CHALLENGE                                                     */
/* -------------------------------------------------------------------------- */

export const WordChallengeGame: React.FC<GameCommonProps> = ({
  settings,
  voiceEnabled,
  highScore,
  onFinishGame,
}) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'gameover'>('idle');
  const [targetWord, setTargetWord] = useState<string>('keyboard');
  const [typed, setTyped] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [wordTimeLeft, setWordTimeLeft] = useState<number>(8);
  const [wordsCleared, setWordsCleared] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('Press Start Game to challenge the timer.');

  const inputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef<number>(Date.now());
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

  const nextChallengeWord = (lvl: number): string => {
    const pool =
      lvl <= 2 ? GAME_WORDS_EASY : lvl <= 4 ? GAME_WORDS_MEDIUM : GAME_WORDS_HARD;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const startGame = () => {
    speechService.cancel();
    const first = nextChallengeWord(1);
    setTargetWord(first);
    setTyped('');
    setScore(0);
    setLevel(1);
    setWordsCleared(0);
    setWordTimeLeft(8);
    startedAtRef.current = Date.now();
    setStatus('playing');
    setFeedback(`Type: ${first}`);
    speak(`Word Challenge started. ${first}`);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setWordTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('gameover');
          const dur = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
          onFinishGame(scoreRef.current, dur);
          soundService.playError(settings.soundEffectsEnabled);
          speak(`Time expired! Final score ${scoreRef.current}.`);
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
    const val = e.target.value;
    setTyped(val);

    if (val === targetWord) {
      soundService.playCorrect(settings.soundEffectsEnabled);
      const nextCleared = wordsCleared + 1;
      const nextLvl = Math.floor(nextCleared / 5) + 1;
      const gained = targetWord.length * 15 + wordTimeLeft * 5;
      const nextScore = score + gained;
      const upcoming = nextChallengeWord(nextLvl);
      const timeBudget = Math.max(4, 9 - Math.floor(nextLvl / 2));

      setWordsCleared(nextCleared);
      setLevel(nextLvl);
      setScore(nextScore);
      setTargetWord(upcoming);
      setTyped('');
      setWordTimeLeft(timeBudget);
      setFeedback(`Correct! Next word: ${upcoming}`);
      speak(`Correct. ${upcoming}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Type each word before its countdown reaches zero. Words grow tougher as you level up.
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
          <div className="text-xs text-slate-500 dark:text-slate-400">Timer</div>
          <div className="font-mono-typing text-lg font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
            {wordTimeLeft}s
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{score}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Level</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{level}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Best</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{Math.max(highScore, score)}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-8 text-center space-y-4">
        <div className="font-mono-typing text-3xl sm:text-4xl font-bold tracking-wide">
          {targetWord.split('').map((ch, idx) => {
            const typedCh = typed[idx];
            if (typedCh === undefined) {
              return <span key={idx} className="text-slate-700 dark:text-slate-300">{ch}</span>;
            }
            if (typedCh === ch) {
              return <span key={idx} className="text-emerald-600 dark:text-emerald-400">{ch}</span>;
            }
            return (
              <span key={idx} className="text-rose-600 dark:text-rose-400 underline decoration-wavy">
                {ch}
              </span>
            );
          })}
        </div>

        <div className="max-w-md mx-auto flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={handleChange}
            disabled={status !== 'playing'}
            aria-label="Type the challenge word"
            placeholder={status === 'playing' ? 'Type word...' : 'Press Start Game'}
            autoComplete="off"
            spellCheck={false}
            className="flex-1 rounded-lg border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 px-4 py-3 font-mono-typing text-lg text-center"
          />
          <button
            type="button"
            onClick={() => speak(targetWord)}
            disabled={!voiceEnabled}
            aria-label="Speak current word"
            className="px-3.5 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-45 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div role="status" aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">
        {feedback}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* GAME 4: SPEED TYPING CHALLENGE (WITH LOCAL LEADERBOARD)                    */
/* -------------------------------------------------------------------------- */

interface SpeedGameProps extends GameCommonProps {
  leaderboard: SpeedLeaderboardEntry[];
}

export const SpeedTypingGame: React.FC<SpeedGameProps> = ({
  settings,
  voiceEnabled,
  leaderboard,
  onFinishGame,
}) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'finished'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [wordQueue, setWordQueue] = useState<string[]>([]);
  const [typed, setTyped] = useState<string>('');
  const [wordsCompleted, setWordsCompleted] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const wordsCompletedRef = useRef<number>(0);
  const totalKeysRef = useRef<number>(0);
  const correctKeysRef = useRef<number>(0);

  wordsCompletedRef.current = wordsCompleted;
  totalKeysRef.current = totalKeystrokes;
  correctKeysRef.current = correctKeystrokes;

  const speak = (text: string) => {
    if (!voiceEnabled) return;
    speechService.speak(text, {
      rate: settings.speechRate,
      volume: settings.speechVolume,
      voiceURI: settings.voiceURI,
      interrupt: true,
    });
  };

  const buildQueue = (count = 15): string[] => {
    const combined = [...GAME_WORDS_EASY, ...GAME_WORDS_MEDIUM];
    return Array.from({ length: count }, () => combined[Math.floor(Math.random() * combined.length)]);
  };

  const startGame = () => {
    speechService.cancel();
    const q = buildQueue(16);
    setWordQueue(q);
    setTyped('');
    setTimeLeft(60);
    setWordsCompleted(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setStatus('playing');
    speak(`Speed Typing Challenge. 60 seconds. First word: ${q[0]}`);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('finished');
          const wpm = wordsCompletedRef.current; // 60s = 1 minute
          const acc =
            totalKeysRef.current === 0
              ? 100
              : Math.round((correctKeysRef.current / totalKeysRef.current) * 100);
          onFinishGame(wpm, 60, {
            wpm,
            accuracy: acc,
            wordsCompleted: wordsCompletedRef.current,
          });
          soundService.playComplete(settings.soundEffectsEnabled);
          speak(`Time is up! ${wpm} words per minute at ${acc} percent accuracy.`);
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
    const currentTarget = wordQueue[0] || '';

    if (nextVal.length > typed.length) {
      const idx = nextVal.length - 1;
      const ch = nextVal[idx];
      if (ch !== ' ') {
        setTotalKeystrokes((p) => p + 1);
        if (ch === currentTarget[idx]) {
          setCorrectKeystrokes((p) => p + 1);
        }
      }
    }

    if (nextVal.endsWith(' ')) {
      const attempt = nextVal.trim();
      if (attempt === currentTarget) {
        soundService.playCorrect(settings.soundEffectsEnabled);
        setWordsCompleted((p) => p + 1);
      } else {
        soundService.playError(settings.soundEffectsEnabled);
      }
      const nextQ = [...wordQueue.slice(1), ...buildQueue(1)];
      setWordQueue(nextQ);
      setTyped('');
      speak(nextQ[0]);
      return;
    }

    setTyped(nextVal);
  };

  const elapsedMin = Math.max(1, 60 - timeLeft) / 60;
  const liveWpm = Math.round(wordsCompleted / elapsedMin);
  const liveAcc =
    totalKeystrokes === 0 ? 100 : Math.round((correctKeystrokes / totalKeystrokes) * 100);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Type each highlighted word and press <strong>Space</strong> to advance. Compete for the top local WPM score.
        </p>
        <div className="flex items-center gap-2">
          {(status === 'idle' || status === 'finished') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'finished' ? 'Play Again' : 'Start 60s Sprint'}</span>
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
          <div className="text-xs text-slate-500 dark:text-slate-400">Time Left</div>
          <div className="font-mono-typing text-lg font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
            {timeLeft}s
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Live WPM</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{liveWpm}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{liveAcc}%</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Words</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{wordsCompleted}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 font-mono-typing text-xl">
          {wordQueue.slice(0, 10).map((w, i) => (
            <span
              key={`${w}-${i}`}
              className={`px-2.5 py-1 rounded-md ${
                i === 0
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {w}
            </span>
          ))}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={handleChange}
          disabled={status !== 'playing'}
          aria-label="Type current word and press Space"
          placeholder={status === 'playing' ? 'Type word + Space...' : 'Click Start 60s Sprint'}
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-lg border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 px-4 py-3 font-mono-typing text-lg"
        />
      </div>

      {/* Local Leaderboard */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-2">
          Local Speed Leaderboard
        </h3>
        {leaderboard.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Complete a 60-second sprint to record your first leaderboard entry.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4">Rank</th>
                  <th className="py-2 pr-4">WPM</th>
                  <th className="py-2 pr-4">Accuracy</th>
                  <th className="py-2 pr-4">Words</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.slice(0, 5).map((entry, idx) => (
                  <tr
                    key={entry.id}
                    className="border-b border-slate-100 dark:border-slate-800/60 tabular-nums"
                  >
                    <td className="py-2 pr-4 font-semibold">#{idx + 1}</td>
                    <td className="py-2 pr-4 font-mono-typing font-bold text-indigo-700 dark:text-indigo-300">
                      {entry.wpm} WPM
                    </td>
                    <td className="py-2 pr-4">{entry.accuracy}%</td>
                    <td className="py-2 pr-4">{entry.wordsCompleted}</td>
                    <td className="py-2 text-slate-500 dark:text-slate-400">
                      {new Date(entry.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* GAME 6: SENTENCE CHALLENGE                                                 */
/* -------------------------------------------------------------------------- */

export const SentenceChallengeGame: React.FC<GameCommonProps> = ({
  settings,
  voiceEnabled,
  highScore,
  onFinishGame,
}) => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'completed'>('idle');
  const [level, setLevel] = useState<number>(1);
  const [sentenceIdx, setSentenceIdx] = useState<number>(0);
  const [typed, setTyped] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [totalChars, setTotalChars] = useState<number>(0);
  const [correctChars, setCorrectChars] = useState<number>(0);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [lastWpm, setLastWpm] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);

  const tierList =
    GAME_SENTENCES_BY_LEVEL[Math.min(level - 1, GAME_SENTENCES_BY_LEVEL.length - 1)];
  const currentSentence = tierList[sentenceIdx % tierList.length];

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
    setLevel(1);
    setSentenceIdx(0);
    setTyped('');
    setScore(0);
    setTotalChars(0);
    setCorrectChars(0);
    setLastWpm(0);
    setStartedAt(Date.now());
    setStatus('playing');
    speak(`Sentence Challenge. Level 1. ${GAME_SENTENCES_BY_LEVEL[0][0]}`);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status !== 'playing') return;
    const nextVal = e.target.value;

    if (nextVal.length > typed.length) {
      const idx = nextVal.length - 1;
      setTotalChars((p) => p + 1);
      if (nextVal[idx] === currentSentence[idx]) {
        setCorrectChars((p) => p + 1);
        soundService.playCorrect(settings.soundEffectsEnabled);
      } else {
        soundService.playError(settings.soundEffectsEnabled);
      }
    }

    setTyped(nextVal);

    if (nextVal === currentSentence) {
      const elapsedSec = Math.max(1, (Date.now() - startedAt) / 1000);
      const wordCount = currentSentence.split(/\s+/).length;
      const roundWpm = Math.round((wordCount / elapsedSec) * 60);
      setLastWpm(roundWpm);
      const nextScore = score + currentSentence.length * 5;
      setScore(nextScore);

      if (sentenceIdx + 1 >= tierList.length) {
        if (level < GAME_SENTENCES_BY_LEVEL.length) {
          const nextLvl = level + 1;
          setLevel(nextLvl);
          setSentenceIdx(0);
          setTyped('');
          setStartedAt(Date.now());
          speak(`Level ${nextLvl}. ${GAME_SENTENCES_BY_LEVEL[nextLvl - 1][0]}`);
        } else {
          setStatus('completed');
          onFinishGame(nextScore, Math.round(elapsedSec));
          soundService.playComplete(settings.soundEffectsEnabled);
          speak(`All sentence levels complete! Score ${nextScore}.`);
        }
      } else {
        const nextIdx = sentenceIdx + 1;
        setSentenceIdx(nextIdx);
        setTyped('');
        setStartedAt(Date.now());
        speak(`Nice! Next sentence: ${tierList[nextIdx]}`);
      }
    }
  };

  const accuracy = totalChars === 0 ? 100 : Math.round((correctChars / totalChars) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Type each sentence accurately. Sentences grow longer at Levels 2 and 3.
        </p>
        <div className="flex items-center gap-2">
          {(status === 'idle' || status === 'completed') && (
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'completed' ? 'Play Again' : 'Start Game'}</span>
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
          <div className="text-xs text-slate-500 dark:text-slate-400">Level</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{level}/3</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Last WPM</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{lastWpm}</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{accuracy}%</div>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-3 py-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">Score (Best {Math.max(highScore, score)})</div>
          <div className="font-mono-typing text-lg font-bold tabular-nums">{score}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-4">
        <div className="font-mono-typing text-xl sm:text-2xl leading-relaxed">
          {currentSentence.split('').map((ch, idx) => {
            const typedCh = typed[idx];
            if (typedCh === undefined) {
              return <span key={idx} className="text-slate-600 dark:text-slate-400">{ch}</span>;
            }
            if (typedCh === ch) {
              return <span key={idx} className="text-emerald-600 dark:text-emerald-400 font-semibold">{ch}</span>;
            }
            return (
              <span key={idx} className="bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-200 underline">
                {ch}
              </span>
            );
          })}
        </div>

        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={handleChange}
            disabled={status !== 'playing'}
            aria-label="Type the target sentence"
            placeholder={status === 'playing' ? 'Type the sentence above...' : 'Press Start Game'}
            autoComplete="off"
            spellCheck={false}
            className="flex-1 rounded-lg border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 px-4 py-3 font-mono-typing text-base"
          />
          <button
            type="button"
            onClick={() => speak(currentSentence)}
            disabled={!voiceEnabled}
            aria-label="Read sentence aloud"
            className="px-3.5 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-45 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
