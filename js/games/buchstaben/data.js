export const LETTER_WORDS = [
  { letter: 'A', word: 'Apfel', emoji: '🍎' },
  { letter: 'B', word: 'Banane', emoji: '🍌' },
  { letter: 'D', word: 'Dinosaurier', emoji: '🦕' },
  { letter: 'E', word: 'Elefant', emoji: '🐘' },
  { letter: 'F', word: 'Fisch', emoji: '🐟' },
  { letter: 'G', word: 'Gitarre', emoji: '🎸' },
  { letter: 'H', word: 'Hund', emoji: '🐶' },
  { letter: 'I', word: 'Igel', emoji: '🦔' },
  { letter: 'K', word: 'Katze', emoji: '🐱' },
  { letter: 'L', word: 'Löwe', emoji: '🦁' },
  { letter: 'M', word: 'Maus', emoji: '🐭' },
  { letter: 'N', word: 'Nase', emoji: '👃' },
  { letter: 'O', word: 'Oktopus', emoji: '🐙' },
  { letter: 'P', word: 'Pinguin', emoji: '🐧' },
  { letter: 'R', word: 'Rakete', emoji: '🚀' },
  { letter: 'S', word: 'Sonne', emoji: '☀️' },
  { letter: 'T', word: 'Tiger', emoji: '🐯' },
  { letter: 'U', word: 'Uhr', emoji: '⏰' },
  { letter: 'V', word: 'Vogel', emoji: '🐦' },
  { letter: 'W', word: 'Wal', emoji: '🐳' },
  { letter: 'Z', word: 'Zebra', emoji: '🦓' }
];

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateLetterQuestion(mode = 'initial', recentKeys = []) {
  const recentSet = new Set(recentKeys.slice(-8));

  if (mode === 'case') {
    let pool = ALPHABET.filter((ch) => !recentSet.has(ch));
    if (pool.length === 0) pool = ALPHABET;
    const upper = pool[Math.floor(Math.random() * pool.length)];
    const lower = upper.toLowerCase();
    const askUpperToLower = Math.random() < 0.55;

    const shown = askUpperToLower ? upper : lower;
    const answer = askUpperToLower ? lower : upper;

    const distractors = [];
    for (const ch of shuffle(ALPHABET)) {
      if (ch === upper) continue;
      distractors.push(askUpperToLower ? ch.toLowerCase() : ch);
      if (distractors.length >= 3) break;
    }

    const options = shuffle([answer, ...distractors]);
    const correctIndex = options.indexOf(answer);

    return {
      mode: 'case',
      key: upper,
      emoji: '',
      word: '',
      maskedWord: shown,
      promptText: askUpperToLower
        ? `Welcher Kleinbuchstabe passt zu ${upper}?`
        : `Welcher Großbuchstabe passt zu ${lower}?`,
      targetLabel: shown,
      options,
      correctIndex,
      speakText: upper
    };
  }

  let pool = LETTER_WORDS.filter((item) => !recentSet.has(item.letter));
  if (pool.length === 0) pool = LETTER_WORDS;
  const item = pool[Math.floor(Math.random() * pool.length)];

  const distractors = [];
  for (const ch of shuffle(ALPHABET)) {
    if (ch !== item.letter) {
      distractors.push(ch);
      if (distractors.length >= 3) break;
    }
  }

  const options = shuffle([item.letter, ...distractors]);
  const correctIndex = options.indexOf(item.letter);
  const maskedWord = `_${item.word.slice(1)}`;

  return {
    mode: 'initial',
    key: item.letter,
    emoji: item.emoji,
    word: item.word,
    maskedWord,
    promptText: `Womit beginnt ${item.word}?`,
    targetLabel: item.letter,
    options,
    correctIndex,
    speakText: `${item.word}`
  };
}
