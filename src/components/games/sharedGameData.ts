import { GameId, UserSettings } from '../../types/typing';
import { SpeechAvailability } from '../../services/speechService';

export interface GameCommonProps {
  settings: UserSettings;
  voiceEnabled: boolean;
  speechAvailability: SpeechAvailability;
  highScore: number;
  onFinishGame: (score: number, durationSec: number, extra?: { wpm: number; accuracy: number; wordsCompleted: number }) => void;
}

export interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  badgeText: string;
}

export const GAME_CATALOG: GameMeta[] = [
  {
    id: 'falling-letters',
    title: 'Falling Letters',
    subtitle: 'Catch descending letters before they hit the floor.',
    badgeText: 'Reflex · Levels',
  },
  {
    id: 'falling-words',
    title: 'Falling Words',
    subtitle: 'Type complete falling words to clear the board.',
    badgeText: 'Arcade · Words',
  },
  {
    id: 'word-challenge',
    title: 'Word Challenge',
    subtitle: 'Beat the countdown timer on increasingly tough words.',
    badgeText: 'Timed · Escalating',
  },
  {
    id: 'speed-typing',
    title: 'Speed Typing Challenge',
    subtitle: 'Type continuous words for 60s and climb the local leaderboard.',
    badgeText: 'WPM · Leaderboard',
  },
  {
    id: 'letter-hunter',
    title: 'Letter Hunter',
    subtitle: 'Spot and strike target keys guided by visual and spoken cues.',
    badgeText: 'Keyboard · Memory',
  },
  {
    id: 'sentence-challenge',
    title: 'Sentence Challenge',
    subtitle: 'Complete longer sentences at higher levels with high accuracy.',
    badgeText: 'Fluency · Speed',
  },
  {
    id: 'number-master',
    title: 'Number Master',
    subtitle: 'Master digits, dates, prices, and Shift + Symbol combos.',
    badgeText: 'Numbers · Symbols',
  },
  {
    id: 'blind-typing',
    title: 'Blind Typing Challenge',
    subtitle: 'Audio-first typing game built for blind and low-vision players.',
    badgeText: 'Audio-First · Accessible',
  },
];

export const GAME_WORDS_EASY = [
  'cat', 'sun', 'map', 'red', 'cup', 'hat', 'pen', 'dog', 'box', 'key',
  'sky', 'run', 'top', 'net', 'bed', 'day', 'fun', 'win', 'air', 'sea',
  'star', 'book', 'home', 'tree', 'wind', 'lamp', 'note', 'hand', 'road', 'fast',
];

export const GAME_WORDS_MEDIUM = [
  'planet', 'silver', 'beacon', 'garden', 'bridge', 'window', 'orange', 'puzzle',
  'forest', 'stream', 'anchor', 'compass', 'lantern', 'harvest', 'rhythm', 'signal',
  'meadow', 'castle', 'bottle', 'pencil', 'ticket', 'rocket', 'pocket', 'market',
];

export const GAME_WORDS_HARD = [
  'accessibility', 'synchronization', 'architecture', 'comprehension',
  'keyboard', 'excellence', 'velocity', 'independence', 'punctuation',
  'imagination', 'extraordinary', 'communication', 'responsibility', 'determination',
];

export const GAME_SENTENCES_BY_LEVEL: string[][] = [
  [
    'Keep your eyes ahead.',
    'Press each key softly.',
    'Daily practice builds speed.',
    'Warm sun lights the park.',
  ],
  [
    'Steady rhythm creates smooth and accurate typing.',
    'Return your fingers cleanly to the home row.',
    'Clear spoken prompts guide every keystroke.',
    'Good posture keeps your hands relaxed today.',
  ],
  [
    'Thoughtful design ensures every student can learn independently and confidently.',
    'High accuracy above ninety-five percent is the fastest route to lasting speed.',
    'Consistent focus during short daily sessions outperforms frantic rushing.',
  ],
];

export const NUMBER_SYMBOL_CHALLENGES: { prompt: string; category: string }[] = [
  { prompt: '4829', category: '4-Digit Number' },
  { prompt: '1095', category: '4-Digit Number' },
  { prompt: '73620', category: '5-Digit Code' },
  { prompt: '$24.99', category: 'Price' },
  { prompt: '12/18/2026', category: 'Date' },
  { prompt: '555-0148', category: 'Phone Number' },
  { prompt: '@admin', category: 'Shift + @' },
  { prompt: '#2026!', category: 'Shift Symbols' },
  { prompt: '98.5%', category: 'Percentage' },
  { prompt: '(a + b)', category: 'Parentheses & Plus' },
  { prompt: 'user@mail.org', category: 'Email Syntax' },
  { prompt: '$1,450 & 10%', category: 'Mixed Symbols' },
  { prompt: '?why/how!', category: 'Punctuation & Slash' },
  { prompt: '[id=42]*8', category: 'Brackets & Operators' },
];
