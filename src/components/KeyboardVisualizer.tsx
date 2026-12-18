import React from 'react';

interface KeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  widthClass?: string;
  finger: string;
}

const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { id: '`', label: '`', shiftLabel: '~', finger: 'Left Pinky' },
    { id: '1', label: '1', shiftLabel: '!', finger: 'Left Pinky' },
    { id: '2', label: '2', shiftLabel: '@', finger: 'Left Ring' },
    { id: '3', label: '3', shiftLabel: '#', finger: 'Left Middle' },
    { id: '4', label: '4', shiftLabel: '$', finger: 'Left Index' },
    { id: '5', label: '5', shiftLabel: '%', finger: 'Left Index' },
    { id: '6', label: '6', shiftLabel: '^', finger: 'Right Index' },
    { id: '7', label: '7', shiftLabel: '&', finger: 'Right Index' },
    { id: '8', label: '8', shiftLabel: '*', finger: 'Right Middle' },
    { id: '9', label: '9', shiftLabel: '(', finger: 'Right Ring' },
    { id: '0', label: '0', shiftLabel: ')', finger: 'Right Pinky' },
    { id: '-', label: '-', shiftLabel: '_', finger: 'Right Pinky' },
    { id: '=', label: '=', shiftLabel: '+', finger: 'Right Pinky' },
    { id: 'Backspace', label: 'Back', widthClass: 'flex-[1.7]', finger: 'Right Pinky' },
  ],
  [
    { id: 'Tab', label: 'Tab', widthClass: 'flex-[1.4]', finger: 'Left Pinky' },
    { id: 'q', label: 'Q', finger: 'Left Pinky' },
    { id: 'w', label: 'W', finger: 'Left Ring' },
    { id: 'e', label: 'E', finger: 'Left Middle' },
    { id: 'r', label: 'R', finger: 'Left Index' },
    { id: 't', label: 'T', finger: 'Left Index' },
    { id: 'y', label: 'Y', finger: 'Right Index' },
    { id: 'u', label: 'U', finger: 'Right Index' },
    { id: 'i', label: 'I', finger: 'Right Middle' },
    { id: 'o', label: 'O', finger: 'Right Ring' },
    { id: 'p', label: 'P', finger: 'Right Pinky' },
    { id: '[', label: '[', shiftLabel: '{', finger: 'Right Pinky' },
    { id: ']', label: ']', shiftLabel: '}', finger: 'Right Pinky' },
    { id: '\\', label: '\\', shiftLabel: '|', widthClass: 'flex-[1.3]', finger: 'Right Pinky' },
  ],
  [
    { id: 'CapsLock', label: 'Caps', widthClass: 'flex-[1.6]', finger: 'Left Pinky' },
    { id: 'a', label: 'A', finger: 'Left Pinky' },
    { id: 's', label: 'S', finger: 'Left Ring' },
    { id: 'd', label: 'D', finger: 'Left Middle' },
    { id: 'f', label: 'F', finger: 'Left Index' },
    { id: 'g', label: 'G', finger: 'Left Index' },
    { id: 'h', label: 'H', finger: 'Right Index' },
    { id: 'j', label: 'J', finger: 'Right Index' },
    { id: 'k', label: 'K', finger: 'Right Middle' },
    { id: 'l', label: 'L', finger: 'Right Ring' },
    { id: ';', label: ';', shiftLabel: ':', finger: 'Right Pinky' },
    { id: "'", label: "'", shiftLabel: '"', finger: 'Right Pinky' },
    { id: 'Enter', label: 'Enter', widthClass: 'flex-[1.8]', finger: 'Right Pinky' },
  ],
  [
    { id: 'ShiftLeft', label: 'Shift', widthClass: 'flex-[2.1]', finger: 'Left Pinky' },
    { id: 'z', label: 'Z', finger: 'Left Pinky' },
    { id: 'x', label: 'X', finger: 'Left Ring' },
    { id: 'c', label: 'C', finger: 'Left Middle' },
    { id: 'v', label: 'V', finger: 'Left Index' },
    { id: 'b', label: 'B', finger: 'Left Index' },
    { id: 'n', label: 'N', finger: 'Right Index' },
    { id: 'm', label: 'M', finger: 'Right Index' },
    { id: ',', label: ',', shiftLabel: '<', finger: 'Right Middle' },
    { id: '.', label: '.', shiftLabel: '>', finger: 'Right Ring' },
    { id: '/', label: '/', shiftLabel: '?', finger: 'Right Pinky' },
    { id: 'ShiftRight', label: 'Shift', widthClass: 'flex-[2.2]', finger: 'Right Pinky' },
  ],
  [
    { id: ' ', label: 'Space', widthClass: 'flex-[6]', finger: 'Thumb' },
  ],
];

const SHIFTED_CHARS = new Set([
  '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+',
  '{', '}', '|', ':', '"', '<', '>', '?',
]);

function resolveTargetKey(targetChar: string | null): {
  baseKeyId: string | null;
  needsShift: boolean;
  recommendedShift: 'ShiftLeft' | 'ShiftRight' | null;
  fingerHint: string;
} {
  if (!targetChar) {
    return { baseKeyId: null, needsShift: false, recommendedShift: null, fingerHint: 'Rest fingers on Home Row (A S D F and J K L ;)' };
  }

  if (targetChar === ' ') {
    return { baseKeyId: ' ', needsShift: false, recommendedShift: null, fingerHint: 'Press Spacebar with your thumb' };
  }

  const isUpperAlpha = /^[A-Z]$/.test(targetChar);
  const isShiftedSymbol = SHIFTED_CHARS.has(targetChar);
  const needsShift = isUpperAlpha || isShiftedSymbol;
  const lower = targetChar.toLowerCase();

  for (const row of KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.id === lower || key.shiftLabel === targetChar) {
        const isLeftHand = key.finger.startsWith('Left');
        const recommendedShift = needsShift ? (isLeftHand ? 'ShiftRight' : 'ShiftLeft') : null;
        const shiftNote = needsShift
          ? ` + Hold ${isLeftHand ? 'Right Shift' : 'Left Shift'}`
          : '';
        return {
          baseKeyId: key.id,
          needsShift,
          recommendedShift,
          fingerHint: `${key.finger}${shiftNote}`,
        };
      }
    }
  }

  return {
    baseKeyId: null,
    needsShift: false,
    recommendedShift: null,
    fingerHint: `Type "${targetChar}"`,
  };
}

interface KeyboardVisualizerProps {
  targetChar: string | null;
  lastPressedKey?: string | null;
  lastKeyCorrect?: boolean | null;
  focusKeys?: string[];
  showFingerHint?: boolean;
}

export const KeyboardVisualizer: React.FC<KeyboardVisualizerProps> = ({
  targetChar,
  lastPressedKey,
  lastKeyCorrect,
  focusKeys = [],
  showFingerHint = true,
}) => {
  const { baseKeyId, recommendedShift, fingerHint } = resolveTargetKey(targetChar);
  const focusLower = new Set(focusKeys.map((k) => k.toLowerCase()));
  const pressedLower = lastPressedKey ? lastPressedKey.toLowerCase() : null;

  return (
    <div className="hc-surface rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      {showFingerHint && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            Finger Guide: <strong className="text-indigo-700 dark:text-indigo-300">{fingerHint}</strong>
          </span>
          {targetChar && (
            <span className="font-mono-typing text-xs text-slate-600 dark:text-slate-400">
              Target key: {targetChar === ' ' ? 'Space' : targetChar}
            </span>
          )}
        </div>
      )}

      <div className="space-y-1.5 select-none overflow-x-auto pb-1" aria-hidden="true">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex gap-1.5 min-w-[540px]">
            {row.map((key) => {
              const isTarget =
                baseKeyId === key.id || recommendedShift === key.id;
              const isPressedMatch =
                pressedLower !== null &&
                (pressedLower === key.id ||
                  (key.shiftLabel && pressedLower === key.shiftLabel.toLowerCase()));
              const isFocus = focusLower.has(key.id) || (key.shiftLabel ? focusLower.has(key.shiftLabel.toLowerCase()) : false);
              const isHomeAnchor = key.id === 'f' || key.id === 'j';

              let stateClasses =
                'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';

              if (isPressedMatch && lastKeyCorrect === false) {
                stateClasses =
                  'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-300 dark:ring-rose-500';
              } else if (isPressedMatch && lastKeyCorrect === true) {
                stateClasses =
                  'bg-emerald-600 border-emerald-700 text-white ring-2 ring-emerald-300 dark:ring-emerald-500';
              } else if (isTarget) {
                stateClasses =
                  'bg-indigo-600 border-indigo-700 text-white ring-2 ring-indigo-300 dark:ring-indigo-400 shadow-sm';
              } else if (isFocus) {
                stateClasses =
                  'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200';
              }

              return (
                <div
                  key={key.id}
                  className={`${key.widthClass || 'flex-1'} h-10 sm:h-11 rounded-lg border flex flex-col items-center justify-center relative font-mono-typing text-xs sm:text-sm font-semibold transition-transform duration-100 ${
                    isTarget ? '-translate-y-0.5' : ''
                  } ${stateClasses}`}
                >
                  {key.shiftLabel && (
                    <span className="text-[10px] leading-none opacity-75 mb-0.5">
                      {key.shiftLabel}
                    </span>
                  )}
                  <span className="leading-none">{key.label}</span>
                  {isHomeAnchor && (
                    <span
                      className={`absolute bottom-1 w-3 h-0.5 rounded-full ${
                        isTarget ? 'bg-white' : 'bg-indigo-500 dark:bg-indigo-400'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
