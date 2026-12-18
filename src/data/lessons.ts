import { Lesson } from '../types/typing';

export const PRACTICE_LESSONS: Lesson[] = [
  {
    id: 'lesson-1',
    number: 1,
    title: 'Home Row Keys',
    subtitle: 'A S D F and J K L ;',
    description:
      'Build your anchor finger positions on the home row. Feel the tactile bumps on F and J with your index fingers.',
    difficulty: 'Beginner',
    exercises: [
      {
        id: 'l1-ex1',
        title: 'Left & Right Hand Anchors',
        instruction:
          'Place your left fingers on A, S, D, F and your right fingers on J, K, L, semicolon. Type each character as prompted.',
        focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
        mode: 'keys',
        promptText: 'a s d f j k l ; a s d f j k l ;',
      },
      {
        id: 'l1-ex2',
        title: 'Individual Finger Drills',
        instruction:
          'Alternate left and right fingers cleanly without lifting your wrists. Return each finger to its home key.',
        focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
        mode: 'keys',
        promptText: 'asdf jkl; asdf jkl; fdsa ;lkj aj sk dl f;',
      },
      {
        id: 'l1-ex3',
        title: 'Home Row Words & Sentences',
        instruction:
          'Practice real words and short phrases built entirely from the home row keys.',
        focusKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
        mode: 'sentences',
        promptText: 'all sad dads ask lads; a glass flask falls; half a salad',
      },
    ],
  },
  {
    id: 'lesson-2',
    number: 2,
    title: 'Top Row Keys',
    subtitle: 'Q W E R T Y U I O P',
    description:
      'Reach upward smoothly from your home row anchor keys to master the top letter row.',
    difficulty: 'Beginner',
    exercises: [
      {
        id: 'l2-ex1',
        title: 'Top Row Individual Keys',
        instruction:
          'Reach upward from the home row to strike Q, W, E, R, T with your left hand and Y, U, I, O, P with your right hand.',
        focusKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
        mode: 'keys',
        promptText: 'q w e r t y u i o p q w e r t y u i o p',
      },
      {
        id: 'l2-ex2',
        title: 'Top Row Drills',
        instruction:
          'Practice quick reaches across both sides of the top row, returning to home row resting posture.',
        focusKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
        mode: 'keys',
        promptText: 'qwert yuiop trewq poiuy qp wo ei ru ty',
      },
      {
        id: 'l2-ex3',
        title: 'Home & Top Row Words',
        instruction:
          'Combine home row and top row keys to type fluid everyday words and phrases.',
        focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'e', 'r', 't', 'i', 'o'],
        mode: 'sentences',
        promptText: 'quiet trees whisper soft stories to early riders',
      },
    ],
  },
  {
    id: 'lesson-3',
    number: 3,
    title: 'Bottom Row Keys',
    subtitle: 'Z X C V B N M',
    description:
      'Curl your fingers downward with control to master the bottom row and connect all three alphabet rows.',
    difficulty: 'Beginner',
    exercises: [
      {
        id: 'l3-ex1',
        title: 'Bottom Row Individual Keys',
        instruction:
          'Move down from home row to type Z, X, C, V, B with your left hand and N, M with your right hand.',
        focusKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
        mode: 'keys',
        promptText: 'z x c v b n m z x c v b n m',
      },
      {
        id: 'l3-ex2',
        title: 'Bottom Row Combinations',
        instruction:
          'Drill alternating bottom row pairs and common letter blends like mb, nc, and vx.',
        focusKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.'],
        mode: 'keys',
        promptText: 'zxcvb mnbvc zn xm cb vn bm, mn.',
      },
      {
        id: 'l3-ex3',
        title: 'All Three Rows Combined',
        instruction:
          'Type complete words and sentences using home, top, and bottom row letters together.',
        focusKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm', 'a', 'e', 'i', 'o', 'u'],
        mode: 'sentences',
        promptText: 'calm zebras move swiftly across vast green valleys',
      },
    ],
  },
  {
    id: 'lesson-4',
    number: 4,
    title: 'Mixed Keyboard Practice',
    subtitle: 'Letters, mixed words & short sentences',
    description:
      'Strengthen muscle memory across the entire alphabet with mixed transitions and balanced finger loads.',
    difficulty: 'Beginner',
    exercises: [
      {
        id: 'l4-ex1',
        title: 'Random Alphabet Sequences',
        instruction:
          'Type varied letter clusters to eliminate hesitation between distant keys.',
        focusKeys: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'],
        mode: 'keys',
        promptText: 'fjp wkx bnq zmc rtv yhl gds uoa ipe cwx',
      },
      {
        id: 'l4-ex2',
        title: 'Mixed Everyday Words',
        instruction:
          'Maintain an even rhythm as you transition through common English words.',
        focusKeys: ['e', 't', 'a', 'o', 'i', 'n', 's', 'r'],
        mode: 'words',
        promptText: 'focus rhythm keyboard balance practice smooth nimble bright',
      },
      {
        id: 'l4-ex3',
        title: 'Full Keyboard Short Sentences',
        instruction:
          'Type full sentences using every part of the alphabet cleanly and accurately.',
        focusKeys: ['a', 'z', 'q', 'p', '.'],
        mode: 'sentences',
        promptText: 'quick brown foxes jump over lazy dogs near quiet parks.',
      },
    ],
  },
  {
    id: 'lesson-5',
    number: 5,
    title: 'Number Keys',
    subtitle: '1 2 3 4 5 6 7 8 9 0',
    description:
      'Master the top number row for entering dates, prices, measurements, and phone numbers without looking down.',
    difficulty: 'Intermediate',
    exercises: [
      {
        id: 'l5-ex1',
        title: 'Number Row Anchors',
        instruction:
          'Reach from the top row to strike numbers 1 through 0. Keep your wrists steady.',
        focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
        mode: 'keys',
        promptText: '1 2 3 4 5 6 7 8 9 0 10 29 38 47 56',
      },
      {
        id: 'l5-ex2',
        title: 'Numbers with Alphabets',
        instruction:
          'Alternate seamlessly between letters and digits as found in codes, rooms, and addresses.',
        focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
        mode: 'words',
        promptText: 'room 402 gate 19 flight 785 unit 36b code 9104',
      },
      {
        id: 'l5-ex3',
        title: 'Prices, Dates & Phone Numbers',
        instruction:
          'Type realistic numeric data including dollar amounts, calendar dates, and telephone numbers.',
        focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '/', '.', '$'],
        mode: 'sentences',
        promptText: 'date 12/08/2026 total $48.95 call 555-019-2834 today',
      },
    ],
  },
  {
    id: 'lesson-6',
    number: 6,
    title: 'Shift Key Practice',
    subtitle: 'Capital letters & shifted symbols',
    description:
      'Use the opposite-hand Shift technique to type capital letters and shifted punctuation effortlessly.',
    difficulty: 'Intermediate',
    exercises: [
      {
        id: 'l6-ex1',
        title: 'Capital Letters & Mixed Case',
        instruction:
          'Hold Right Shift for left-hand capitals and Left Shift for right-hand capitals.',
        focusKeys: ['Shift', 'A', 'S', 'D', 'J', 'K', 'L'],
        mode: 'words',
        promptText: 'Alice Bob Clara David Elena Frank Grace Henry',
      },
      {
        id: 'l6-ex2',
        title: 'Shift with Number Keys',
        instruction:
          'Hold Shift while pressing number keys to produce common symbols.',
        focusKeys: ['Shift', '!', '@', '#', '$', '%', '&', '*'],
        mode: 'keys',
        promptText: '! @ # $ % ^ & * ( ) !1 @2 #3 $4 %5',
      },
      {
        id: 'l6-ex3',
        title: 'Shift with Punctuation & Names',
        instruction:
          'Combine capital letters and shifted punctuation in natural sentences.',
        focusKeys: ['Shift', '?', ':', '"', '!'],
        mode: 'sentences',
        promptText: 'Hello Maria! Did Dr. Patel say: "Meet at 9:30 AM?"',
      },
    ],
  },
  {
    id: 'lesson-7',
    number: 7,
    title: 'Special Characters',
    subtitle: '@ # $ % & * ( ) ! ? / \\ + - =',
    description:
      'Build precision with programming symbols, math operators, email syntax, and brackets.',
    difficulty: 'Intermediate',
    exercises: [
      {
        id: 'l7-ex1',
        title: 'Common Web & Math Symbols',
        instruction:
          'Locate and strike core special characters cleanly using Shift where required.',
        focusKeys: ['@', '#', '$', '%', '&', '*', '(', ')'],
        mode: 'keys',
        promptText: '@ # $ % & * ( ) ! ? / \\ + - =',
      },
      {
        id: 'l7-ex2',
        title: 'Brackets & Punctuation',
        instruction:
          'Practice pairing parentheses, square brackets, braces, and slashes.',
        focusKeys: ['(', ')', '[', ']', '{', '}', '/', '\\'],
        mode: 'keys',
        promptText: '(a + b) [item-1] {key: value} path/to/file c:\\docs',
      },
      {
        id: 'l7-ex3',
        title: 'Symbols in Real Contexts',
        instruction:
          'Type email addresses, percentages, equations, and hashtags in real phrases.',
        focusKeys: ['@', '.', '%', '+', '=', '#', '?'],
        mode: 'sentences',
        promptText: 'Email support@keymaster.org for 100% access! Is 12 + 8 = 20? #typing',
      },
    ],
  },
  {
    id: 'lesson-8',
    number: 8,
    title: 'Word Practice',
    subtitle: 'Beginner, intermediate & advanced vocabulary',
    description:
      'Transition from single-character thinking to whole-word patterns across three vocabulary tiers.',
    difficulty: 'Intermediate',
    exercises: [
      {
        id: 'l8-ex1',
        title: 'Beginner Words',
        instruction:
          'Build fluid rhythm with short, high-frequency words.',
        focusKeys: ['a', 'e', 'i', 'o', 'u', 't', 'n', 's'],
        mode: 'words',
        promptText: 'time work hand book tree road wind star light home desk note',
      },
      {
        id: 'l8-ex2',
        title: 'Intermediate Words',
        instruction:
          'Type medium-length words with common prefixes and suffixes.',
        focusKeys: ['c', 'm', 'p', 'r', 't', 'y'],
        mode: 'words',
        promptText: 'keyboard learning progress accuracy practice rhythm thoughtful creative',
      },
      {
        id: 'l8-ex3',
        title: 'Advanced Words',
        instruction:
          'Challenge your finger independence with longer, multi-syllable words.',
        focusKeys: ['q', 'x', 'z', 'v', 'b'],
        mode: 'words',
        promptText: 'accessibility synchronization extraordinary architecture velocity comprehension',
      },
    ],
  },
  {
    id: 'lesson-9',
    number: 9,
    title: 'Sentence Practice',
    subtitle: 'Short sentences, long sentences & paragraphs',
    description:
      'Develop sustained typing flow with proper capitalization, spacing, and punctuation.',
    difficulty: 'Advanced',
    exercises: [
      {
        id: 'l9-ex1',
        title: 'Short Clear Sentences',
        instruction:
          'Focus on clean spacing and crisp punctuation after each sentence.',
        focusKeys: ['.', ',', 'Shift'],
        mode: 'sentences',
        promptText: 'Good posture helps your speed. Keep your eyes on the screen. Stay relaxed.',
      },
      {
        id: 'l9-ex2',
        title: 'Long Flowing Sentences',
        instruction:
          'Maintain steady accuracy across longer clauses without rushing.',
        focusKeys: [',', ';', '.'],
        mode: 'sentences',
        promptText:
          'When you practice touch typing for fifteen minutes every morning, your accuracy improves noticeably within two weeks.',
      },
      {
        id: 'l9-ex3',
        title: 'Full Paragraph Typing',
        instruction:
          'Type a cohesive paragraph from start to finish while preserving rhythm and precision.',
        focusKeys: ['.', ',', 'Shift'],
        mode: 'paragraph',
        promptText:
          'Technology becomes truly empowering when everyone can use it comfortably. Clear audio guidance, thoughtful keyboard navigation, and patient daily practice turn complex tools into natural extensions of thought.',
      },
    ],
  },
  {
    id: 'lesson-10',
    number: 10,
    title: 'Advanced Typing',
    subtitle: 'Complete keyboard fluency & speed mastery',
    description:
      'Put everything together—letters, numbers, capitals, and symbols—in demanding real-world passages.',
    difficulty: 'Advanced',
    exercises: [
      {
        id: 'l10-ex1',
        title: 'Complete Keyboard Drill',
        instruction:
          'Combine mixed case, numbers, and punctuation in one continuous drill.',
        focusKeys: ['Shift', '1', '2', '@', '%', '-', '.'],
        mode: 'sentences',
        promptText:
          'Report #204: Accuracy reached 98.5% at 72 WPM! Contact team@studio.org before 05:30 PM.',
      },
      {
        id: 'l10-ex2',
        title: 'Precision & Endurance Passage',
        instruction:
          'Aim for zero unforced errors across complex technical and editorial phrasing.',
        focusKeys: ['(', ')', '-', ',', '.'],
        mode: 'paragraph',
        promptText:
          'Consistent rhythm beats frantic bursts of speed. Experienced typists read two or three words ahead, allowing their fingers to glide smoothly across home, top, and bottom rows while maintaining 98% accuracy.',
      },
      {
        id: 'l10-ex3',
        title: 'Mastery Challenge Paragraph',
        instruction:
          'Complete this final benchmark paragraph with strong speed and control.',
        focusKeys: ['"', ';', ':', '%', '.'],
        mode: 'paragraph',
        promptText:
          'In 2026, accessible software design is essential: clear contrast, reliable keyboard shortcuts, and spoken feedback help every learner succeed. Remember the rule: "Accuracy first, speed follows naturally!"',
      },
    ],
  },
];
