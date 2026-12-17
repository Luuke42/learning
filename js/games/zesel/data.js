export const SPEED_SECONDS = {
  verySlow: 9.5,
  slow: 6.2,
  normal: 4.6,
  fast: 3.3
};

const PROGRESSIVE_START_SECONDS = 5.8;
const PROGRESSIVE_MIN_SECONDS = 1.85;

export function getWaveDurationSeconds(speed, progressiveStep = 0) {
  if (speed === 'progressive') {
    return Math.max(
      PROGRESSIVE_MIN_SECONDS,
      PROGRESSIVE_START_SECONDS * Math.pow(0.935, Math.max(0, progressiveStep))
    );
  }
  return SPEED_SECONDS[speed] || SPEED_SECONDS.normal;
}

export function getProgressiveSpeedMultiplier(progressiveStep = 0) {
  return PROGRESSIVE_START_SECONDS / getWaveDurationSeconds('progressive', progressiveStep);
}

export const MATH_LEVELS = {
  easy: { id: 'easy', label: 'Bis 10' },
  medium: { id: 'medium', label: 'Bis 20' },
  hard: { id: 'hard', label: 'Bis 100 & ×' }
};

export const WORD_TIERS = {
  easy: { id: 'easy', label: 'Einfach' },
  all: { id: 'all', label: 'Alle Wörter' }
};

export const WORD_BANK = [
  { word: 'Banane', emoji: '🍌', tier: 'easy', group: 'fruit' },
  { word: 'Auto', emoji: '🚗', tier: 'easy', group: 'vehicle' },
  { word: 'Eisenbahn', emoji: '🚂', tier: 'all', group: 'vehicle' },
  { word: 'Apfel', emoji: '🍎', tier: 'easy', group: 'fruit' },
  { word: 'Hund', emoji: '🐶', tier: 'easy', group: 'animal' },
  { word: 'Katze', emoji: '🐱', tier: 'easy', group: 'animal' },
  { word: 'Haus', emoji: '🏠', tier: 'easy', group: 'object' },
  { word: 'Baum', emoji: '🌳', tier: 'easy', group: 'nature' },
  { word: 'Sonne', emoji: '☀️', tier: 'easy', group: 'nature' },
  { word: 'Mond', emoji: '🌙', tier: 'easy', group: 'nature' },
  { word: 'Ball', emoji: '⚽', tier: 'easy', group: 'object' },
  { word: 'Fisch', emoji: '🐟', tier: 'easy', group: 'animal' },
  { word: 'Brot', emoji: '🍞', tier: 'easy', group: 'food' },
  { word: 'Buch', emoji: '📖', tier: 'easy', group: 'object' },
  { word: 'Blume', emoji: '🌸', tier: 'easy', group: 'nature' },
  { word: 'Bär', emoji: '🐻', tier: 'easy', group: 'animal' },
  { word: 'Maus', emoji: '🐭', tier: 'easy', group: 'animal' },
  { word: 'Ente', emoji: '🦆', tier: 'easy', group: 'animal' },
  { word: 'Schwein', emoji: '🐷', tier: 'all', group: 'animal' },
  { word: 'Kuh', emoji: '🐮', tier: 'easy', group: 'animal' },
  { word: 'Stern', emoji: '⭐', tier: 'easy', group: 'nature' },
  { word: 'Eis', emoji: '🍦', tier: 'easy', group: 'food' },
  { word: 'Kuchen', emoji: '🎂', tier: 'easy', group: 'food' },
  { word: 'Boot', emoji: '⛵', tier: 'easy', group: 'vehicle' },
  { word: 'Bus', emoji: '🚌', tier: 'easy', group: 'vehicle' },
  { word: 'Fahrrad', emoji: '🚲', tier: 'all', group: 'vehicle' },
  { word: 'Flugzeug', emoji: '✈️', tier: 'all', group: 'vehicle' },
  { word: 'Rakete', emoji: '🚀', tier: 'all', group: 'vehicle' },
  { word: 'Feuerwehr', emoji: '🚒', tier: 'all', group: 'vehicle' },
  { word: 'Traktor', emoji: '🚜', tier: 'all', group: 'vehicle' },
  { word: 'Erdbeere', emoji: '🍓', tier: 'all', group: 'fruit' },
  { word: 'Kirsche', emoji: '🍒', tier: 'all', group: 'fruit' },
  { word: 'Trauben', emoji: '🍇', tier: 'all', group: 'fruit' },
  { word: 'Karotte', emoji: '🥕', tier: 'all', group: 'food' },
  { word: 'Brezel', emoji: '🥨', tier: 'all', group: 'food' },
  { word: 'Elefant', emoji: '🐘', tier: 'all', group: 'animal' },
  { word: 'Löwe', emoji: '🦁', tier: 'easy', group: 'animal' },
  { word: 'Frosch', emoji: '🐸', tier: 'easy', group: 'animal' },
  { word: 'Schmetterling', emoji: '🦋', tier: 'all', group: 'animal' },
  { word: 'Schildkröte', emoji: '🐢', tier: 'all', group: 'animal' },
  { word: 'Dinosaurier', emoji: '🦕', tier: 'all', group: 'animal' },
  { word: 'Biene', emoji: '🐝', tier: 'easy', group: 'animal' },
  { word: 'Eule', emoji: '🦉', tier: 'easy', group: 'animal' },
  { word: 'Regenbogen', emoji: '🌈', tier: 'all', group: 'nature' },
  { word: 'Schneemann', emoji: '⛄', tier: 'all', group: 'nature' },
  { word: 'Krone', emoji: '👑', tier: 'easy', group: 'object' },
  { word: 'Gitarre', emoji: '🎸', tier: 'all', group: 'object' },
  { word: 'Schlüssel', emoji: '🔑', tier: 'all', group: 'object' },
  { word: 'Regenschirm', emoji: '☂️', tier: 'all', group: 'object' },
  { word: 'Luftballon', emoji: '🎈', tier: 'all', group: 'object' },
  { word: 'Geschenk', emoji: '🎁', tier: 'all', group: 'object' }
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickLane(avoidLane = null) {
  const lanes = [0, 1, 2];
  if (avoidLane !== null && avoidLane !== undefined && lanes.includes(avoidLane)) {
    const filtered = lanes.filter((lane) => lane !== avoidLane);
    return filtered[randInt(0, filtered.length - 1)];
  }
  return lanes[randInt(0, lanes.length - 1)];
}

function buildMathDistractors(correct, maxValue) {
  const candidates = new Set();
  const offsets = [-4, -3, -2, -1, 1, 2, 3, 4, -10, 10];
  for (const offset of shuffle(offsets)) {
    const candidate = correct + offset;
    if (candidate >= 0 && candidate !== correct && candidate <= maxValue) {
      candidates.add(candidate);
      if (candidates.size >= 5) break;
    }
  }

  let fallback = 0;
  while (candidates.size < 2) {
    if (fallback !== correct) {
      candidates.add(fallback);
    }
    fallback++;
  }

  return shuffle([...candidates]).slice(0, 2);
}

export function generateMathQuestion(level = 'easy', avoidLane = null) {
  let a = 1;
  let b = 1;
  let op = '+';
  let result = 2;
  let maxOpt = 12;

  if (level === 'easy') {
    op = Math.random() < 0.65 ? '+' : '-';
    if (op === '+') {
      a = randInt(1, 9);
      b = randInt(0, 10 - a);
      result = a + b;
    } else {
      a = randInt(2, 10);
      b = randInt(1, a);
      result = a - b;
    }
    maxOpt = 12;
  } else if (level === 'medium') {
    op = Math.random() < 0.58 ? '+' : '-';
    if (op === '+') {
      a = randInt(2, 16);
      b = randInt(1, 20 - a);
      result = a + b;
    } else {
      a = randInt(6, 20);
      b = randInt(1, a - 1);
      result = a - b;
    }
    maxOpt = 24;
  } else {
    const roll = Math.random();
    if (roll < 0.36) {
      op = '×';
      a = randInt(2, 9);
      b = randInt(2, 9);
      result = a * b;
      maxOpt = 90;
    } else if (roll < 0.68) {
      op = '+';
      a = randInt(8, 45);
      b = randInt(4, 60 - a);
      result = a + b;
      maxOpt = 80;
    } else {
      op = '-';
      a = randInt(15, 60);
      b = randInt(4, a - 2);
      result = a - b;
      maxOpt = 65;
    }
  }

  const distractors = buildMathDistractors(result, maxOpt);
  const correctIndex = pickLane(avoidLane);
  const options = new Array(3);
  options[correctIndex] = String(result);

  let dIdx = 0;
  for (let lane = 0; lane < 3; lane++) {
    if (lane !== correctIndex) {
      options[lane] = String(distractors[dIdx++]);
    }
  }

  const spokenOp = op === '+' ? 'plus' : op === '-' ? 'minus' : 'mal';
  return {
    prompt: `${a} ${op} ${b} = ?`,
    answer: String(result),
    options,
    correctIndex,
    speakText: `${a} ${spokenOp} ${b}`
  };
}

export function generateWordQuestion(tier = 'easy', recentWords = [], avoidLane = null) {
  const pool = tier === 'easy' ? WORD_BANK.filter((item) => item.tier === 'easy') : WORD_BANK;
  const recentSet = new Set(recentWords.slice(-8));
  let freshPool = pool.filter((item) => !recentSet.has(item.word));
  if (freshPool.length === 0) {
    freshPool = pool;
  }

  const target = freshPool[randInt(0, freshPool.length - 1)];
  const usedGroups = new Set([target.group]);
  const distractors = [];

  for (const item of shuffle(WORD_BANK)) {
    if (item.word === target.word) continue;
    if (!usedGroups.has(item.group)) {
      distractors.push(item);
      usedGroups.add(item.group);
      if (distractors.length === 2) break;
    }
  }

  if (distractors.length < 2) {
    for (const item of shuffle(WORD_BANK)) {
      if (item.word !== target.word && !distractors.includes(item)) {
        distractors.push(item);
        if (distractors.length === 2) break;
      }
    }
  }

  const correctIndex = pickLane(avoidLane);
  const options = new Array(3);
  options[correctIndex] = target.emoji;

  let dIdx = 0;
  for (let lane = 0; lane < 3; lane++) {
    if (lane !== correctIndex) {
      options[lane] = distractors[dIdx++].emoji;
    }
  }

  return {
    prompt: target.word,
    answer: target.emoji,
    options,
    correctIndex,
    speakText: target.word,
    word: target.word
  };
}
