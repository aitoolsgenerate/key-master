export interface SpeechAvailability {
  supported: boolean;
  hasVoices: boolean;
  voices: SpeechSynthesisVoice[];
  fallbackMessage: string | null;
}

export interface SpeakOptions {
  rate?: number;
  volume?: number;
  voiceURI?: string;
  interrupt?: boolean;
  onEnd?: () => void;
  onError?: () => void;
}

const SYMBOL_NAMES: Record<string, string> = {
  ' ': 'Space',
  '\n': 'Enter',
  '.': 'Period',
  ',': 'Comma',
  ';': 'Semicolon',
  ':': 'Colon',
  '!': 'Exclamation mark',
  '?': 'Question mark',
  '@': 'At sign',
  '#': 'Hash',
  '$': 'Dollar sign',
  '%': 'Percent sign',
  '&': 'Ampersand',
  '*': 'Asterisk',
  '(': 'Left parenthesis',
  ')': 'Right parenthesis',
  '-': 'Hyphen',
  '_': 'Underscore',
  '+': 'Plus',
  '=': 'Equals',
  '/': 'Forward slash',
  '\\': 'Backslash',
  '[': 'Left bracket',
  ']': 'Right bracket',
  '{': 'Left brace',
  '}': 'Right brace',
  '<': 'Less than',
  '>': 'Greater than',
  '"': 'Double quote',
  "'": 'Apostrophe',
  '`': 'Backtick',
  '~': 'Tilde',
  '^': 'Caret',
  '|': 'Vertical bar',
};

export function formatCharForSpeech(char: string): string {
  if (!char) return '';
  if (SYMBOL_NAMES[char]) {
    return SYMBOL_NAMES[char];
  }
  if (/^[A-Z]$/.test(char)) {
    return `Capital ${char}`;
  }
  return char;
}

class SpeechService {
  private voices: SpeechSynthesisVoice[] = [];
  private listeners: Set<(avail: SpeechAvailability) => void> = new Set();
  private sequenceToken = 0;
  private initialized = false;

  constructor() {
    this.init();
  }

  private init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    if (!('speechSynthesis' in window)) {
      return;
    }

    const loadVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) {
          this.voices = list;
          this.notify();
        }
      } catch {
        // Ignore browser quirks
      }
    };

    loadVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Some browsers populate voices asynchronously slightly after load
    setTimeout(loadVoices, 250);
    setTimeout(loadVoices, 1000);
  }

  public getAvailability(): SpeechAvailability {
    const supported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (!supported) {
      return {
        supported: false,
        hasVoices: false,
        voices: [],
        fallbackMessage:
          'Browser SpeechSynthesis is not supported in this browser. Visual and screen-reader ARIA cues remain active.',
      };
    }

    const currentVoices = this.voices.length > 0 ? this.voices : window.speechSynthesis.getVoices();
    if (currentVoices.length > this.voices.length) {
      this.voices = currentVoices;
    }

    if (!this.voices || this.voices.length === 0) {
      return {
        supported: true,
        hasVoices: false,
        voices: [],
        fallbackMessage:
          'No text-to-speech voices were detected on this device or browser. On-screen feedback and ARIA live regions remain active.',
      };
    }

    return {
      supported: true,
      hasVoices: true,
      voices: this.voices,
      fallbackMessage: null,
    };
  }

  public subscribe(cb: (avail: SpeechAvailability) => void): () => void {
    this.listeners.add(cb);
    cb(this.getAvailability());
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify(): void {
    const avail = this.getAvailability();
    this.listeners.forEach((cb) => cb(avail));
  }

  public cancel(): void {
    this.sequenceToken += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public pause(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore
      }
    }
  }

  public resume(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore
      }
    }
  }

  public isSpeaking(): boolean {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      return window.speechSynthesis.speaking;
    }
    return false;
  }

  public isPaused(): boolean {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      return window.speechSynthesis.paused;
    }
    return false;
  }

  public speak(text: string, options: SpeakOptions = {}): boolean {
    const trimmed = text.trim();
    if (!trimmed) return false;

    const avail = this.getAvailability();
    if (!avail.supported || !avail.hasVoices) {
      return false;
    }

    const {
      rate = 1,
      volume = 1,
      voiceURI = '',
      interrupt = true,
      onEnd,
      onError,
    } = options;

    if (interrupt) {
      this.cancel();
    }

    const token = ++this.sequenceToken;

    try {
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.rate = Math.min(2.0, Math.max(0.5, rate));
      utterance.volume = Math.min(1.0, Math.max(0.0, volume));

      if (voiceURI) {
        const selected = avail.voices.find((v) => v.voiceURI === voiceURI);
        if (selected) {
          utterance.voice = selected;
        }
      } else {
        const englishVoice =
          avail.voices.find((v) => v.default && v.lang.startsWith('en')) ||
          avail.voices.find((v) => v.lang.startsWith('en')) ||
          avail.voices[0];
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
      }

      utterance.onend = () => {
        if (token === this.sequenceToken && onEnd) {
          onEnd();
        }
      };
      utterance.onerror = () => {
        if (token === this.sequenceToken && onError) {
          onError();
        }
      };

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }
}

export const speechService = new SpeechService();
