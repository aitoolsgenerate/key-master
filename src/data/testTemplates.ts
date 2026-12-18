import { TestTemplate, TestTemplateCategory } from '../types/typing';

export const TEST_TEMPLATE_CATEGORIES: TestTemplateCategory[] = [
  'Beginner English',
  'Intermediate English',
  'Advanced English',
  'Educational',
  'Business',
  'General Knowledge',
  'Random Words',
  'Random Sentences',
  'Numbers & Symbols',
];

export const TEST_TEMPLATES: TestTemplate[] = [
  {
    id: 'beg-1',
    category: 'Beginner English',
    title: 'Morning Walk in the Park',
    text: 'Learning typing is an important computer skill. Every morning I walk through the quiet park near my home. The sun feels warm and the air smells fresh. Birds sing in the tall green trees while people walk their dogs along the clean path.',
  },
  {
    id: 'beg-2',
    category: 'Beginner English',
    title: 'Simple Daily Habits',
    text: 'Small steps every day lead to strong skills over time. Start slowly and press each key with care. Keep your hands relaxed and look ahead at the next word. Soon your fingers will remember where each letter sits.',
  },
  {
    id: 'int-1',
    category: 'Intermediate English',
    title: 'The Art of Focused Practice',
    text: 'Effective practice requires patience, clear feedback, and steady focus. Rather than rushing through unfamiliar words, skilled learners slow down on difficult letter combinations until their muscle memory stabilizes. Over several weeks, accuracy becomes effortless and typing speed rises naturally.',
  },
  {
    id: 'int-2',
    category: 'Intermediate English',
    title: 'Libraries and Digital Literacy',
    text: 'Modern public libraries serve as vibrant community hubs for lifelong learning. Visitors attend workshops on writing, coding, and assistive technology while borrowing books and audio materials. Quiet reading rooms sit alongside collaborative spaces built for shared discovery.',
  },
  {
    id: 'adv-1',
    category: 'Advanced English',
    title: 'Designing Universal Interfaces',
    text: 'Thoughtful accessibility transforms software from a narrow utility into a genuinely inclusive instrument. Semantic structure, predictable keyboard navigation, high-contrast typography, and responsive speech synthesis ensure that blind, low-vision, and sighted users operate with equal independence and confidence.',
  },
  {
    id: 'adv-2',
    category: 'Advanced English',
    title: 'Cognitive Rhythm and Flow',
    text: 'Neuroscientists studying skilled motor performance observe that proficient typists chunk common letter sequences into unified gestures. When cognitive load shifts from locating individual characters to phrasing complete ideas, written communication flows nearly as seamlessly as spoken conversation.',
  },
  {
    id: 'edu-1',
    category: 'Educational',
    title: 'How Sound Waves Travel',
    text: 'Sound travels as mechanical vibrations moving through air, water, or solid materials. When an object vibrates, it pushes nearby molecules together into compressions followed by rarefactions. Our ears detect these rapid pressure changes and translate them into speech, music, and environmental awareness.',
  },
  {
    id: 'edu-2',
    category: 'Educational',
    title: 'The Water Cycle Explained',
    text: 'Solar energy warms oceans, lakes, and rivers, turning liquid water into invisible vapor that rises into the atmosphere. As warm vapor cools at higher altitudes, it condenses into tiny droplets forming clouds. Eventually gravity pulls precipitation back to Earth, replenishing streams and groundwater.',
  },
  {
    id: 'bus-1',
    category: 'Business',
    title: 'Quarterly Project Review',
    text: 'Thank you for submitting the third-quarter operations summary ahead of Friday afternoon. Our engineering and customer support teams reduced onboarding wait times by twenty-four percent while maintaining high satisfaction scores. Next week we will finalize budget allocations for regional training.',
  },
  {
    id: 'bus-2',
    category: 'Business',
    title: 'Clear Workplace Communication',
    text: 'Concise written updates save teams hours of unnecessary meetings. Begin each message with the primary decision or action item, list key deadlines clearly, and state who owns each deliverable. Respecting a reader time builds trust across departments.',
  },
  {
    id: 'gk-1',
    category: 'General Knowledge',
    title: 'History of the QWERTY Keyboard',
    text: 'Christopher Latham Sholes developed the QWERTY layout in the late nineteenth century for mechanical typewriters. By placing frequently paired letters apart, the design reduced jamming between swinging metal typebars. Although modern digital keyboards have no mechanical arms, the familiar layout remains the global standard.',
  },
  {
    id: 'gk-2',
    category: 'General Knowledge',
    title: 'Deep Ocean Exploration',
    text: 'More than eighty percent of Earth ocean floor remains mapped only in coarse detail. Autonomous underwater vehicles equipped with sonar arrays and pressure-resistant sensors help researchers chart hydrothermal vents, underwater mountain ranges, and resilient deep-sea ecosystems.',
  },
  {
    id: 'rw-1',
    category: 'Random Words',
    title: 'Common Fluency Word Set',
    text: 'anchor balance clarity rhythm journey focus garden bridge lantern forest wisdom sparkle silver window cloud planet harbor stream steady motion gentle signal compass harvest meadow lantern',
  },
  {
    id: 'rs-1',
    category: 'Random Sentences',
    title: 'Varied Sentence Practice',
    text: 'The silver train arrived exactly on time. Bright lanterns lit the quiet evening market. Every student practiced typing with steady focus. Fresh rain cooled the warm city streets. Good tools empower thoughtful work.',
  },
  {
    id: 'ns-1',
    category: 'Numbers & Symbols',
    title: 'Technical & Financial Entry',
    text: 'Invoice #4821 dated 11/04/2026 totals $1,249.50 (including 8.5% tax). Send confirmation to billing@northstar.org or call 800-555-0147. Verify code [A-904] & batch #72 before 04:30 PM!',
  },
];

const WORD_POOLS = {
  beginner: [
    'time', 'hand', 'book', 'tree', 'road', 'wind', 'star', 'home', 'desk', 'note',
    'lamp', 'bird', 'rain', 'song', 'door', 'page', 'park', 'warm', 'soft', 'calm',
    'walk', 'read', 'play', 'help', 'kind', 'open', 'fast', 'good', 'blue', 'word',
  ],
  intermediate: [
    'keyboard', 'practice', 'rhythm', 'learning', 'journey', 'balance', 'compass',
    'lantern', 'meadow', 'window', 'student', 'library', 'message', 'digital',
    'support', 'quality', 'morning', 'whisper', 'harvest', 'horizon', 'purpose',
    'clarity', 'pattern', 'station', 'battery', 'monitor', 'teacher', 'version',
  ],
  advanced: [
    'accessibility', 'architecture', 'synchronization', 'comprehension', 'independent',
    'punctuation', 'environment', 'communication', 'collaboration', 'extraordinary',
    'efficiency', 'precision', 'persistence', 'application', 'transformation',
    'recognition', 'responsible', 'characteristic', 'visualization', 'consistency',
  ],
};

const SENTENCE_POOLS = {
  beginner: [
    'The sun shines on the quiet green park.',
    'Keep your hands calm on the home row.',
    'A small step each day builds real skill.',
    'Blue birds sing near the open window.',
    'Read each word carefully before you type.',
    'Fresh water flows down the rocky stream.',
  ],
  intermediate: [
    'Steady typing rhythm improves both speed and daily comfort.',
    'Clear spoken feedback helps learners catch mistakes right away.',
    'Libraries offer free resources for curious readers of every age.',
    'Good ergonomics protect your wrists during long writing sessions.',
    'Practice difficult letter combinations slowly until they feel natural.',
  ],
  advanced: [
    'Inclusive software design ensures that keyboard-only and screen-reader users work without barriers.',
    'Consistent accuracy above ninety-six percent builds a reliable foundation for lasting speed.',
    'When typing becomes automatic, your mind stays completely focused on crafting clear ideas.',
    'Complex numeric entries like $492.85 and dates such as 12/18/2026 demand careful top-row control.',
  ],
};

export function generateRandomTestText(
  difficulty: 'beginner' | 'intermediate' | 'advanced',
  mode: 'words' | 'sentences' | 'paragraph',
  wordTarget = 35
): string {
  const pickRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  if (mode === 'words') {
    const pool = WORD_POOLS[difficulty];
    const result: string[] = [];
    for (let i = 0; i < wordTarget; i++) {
      result.push(pickRandom(pool));
    }
    return result.join(' ');
  }

  const sentences = [...SENTENCE_POOLS[difficulty]];
  // Shuffle sentences
  for (let i = sentences.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [sentences[i], sentences[j]] = [sentences[j], sentences[i]];
  }

  if (mode === 'sentences') {
    return sentences.slice(0, 4).join(' ');
  }

  // Paragraph mode: combine shuffled sentences up to ~55+ words
  const combined: string[] = [];
  let count = 0;
  let idx = 0;
  while (count < Math.max(45, wordTarget) && idx < 10) {
    const s = sentences[idx % sentences.length];
    combined.push(s);
    count += s.split(/\s+/).length;
    idx++;
  }
  return combined.join(' ');
}
