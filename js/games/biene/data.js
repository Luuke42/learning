export const RHYME_PAIRS = [
  { group: 'aus', a: { word: 'Haus', emoji: '🏠' }, b: { word: 'Maus', emoji: '🐭' } },
  { group: 'ase', a: { word: 'Nase', emoji: '👃' }, b: { word: 'Hase', emoji: '🐰' } },
  { group: 'onne', a: { word: 'Sonne', emoji: '☀️' }, b: { word: 'Tonne', emoji: '🗑️' } },
  { group: 'und', a: { word: 'Hund', emoji: '🐶' }, b: { word: 'Mund', emoji: '👄' } },
  { group: 'uh', a: { word: 'Kuh', emoji: '🐮' }, b: { word: 'Schuh', emoji: '👞' } },
  { group: 'ot', a: { word: 'Brot', emoji: '🍞' }, b: { word: 'Boot', emoji: '⛵' } },
  { group: 'aer', a: { word: 'Bär', emoji: '🐻' }, b: { word: 'Meer', emoji: '🌊' } },
  { group: 'ahn', a: { word: 'Zahn', emoji: '🦷' }, b: { word: 'Hahn', emoji: '🐓' } },
  { group: 'eis', a: { word: 'Eis', emoji: '🍦' }, b: { word: 'Reis', emoji: '🍚' } },
  { group: 'ein', a: { word: 'Schwein', emoji: '🐷' }, b: { word: 'Stein', emoji: '🪨' } },
  { group: 'ose', a: { word: 'Rose', emoji: '🌹' }, b: { word: 'Hose', emoji: '👖' } },
  { group: 'and', a: { word: 'Hand', emoji: '✋' }, b: { word: 'Sand', emoji: '🏖️' } },
  { group: 'atze', a: { word: 'Katze', emoji: '🐱' }, b: { word: 'Tatze', emoji: '🐾' } },
  { group: 'eld', a: { word: 'Geld', emoji: '💰' }, b: { word: 'Welt', emoji: '🌍' } },
  { group: 'all', a: { word: 'Ball', emoji: '⚽' }, b: { word: 'Knall', emoji: '💥' } },
  { group: 'ind', a: { word: 'Kind', emoji: '🧒' }, b: { word: 'Wind', emoji: '💨' } },
  { group: 'iene', a: { word: 'Biene', emoji: '🐝' }, b: { word: 'Schiene', emoji: '🛤️' } },
  { group: 'aum', a: { word: 'Baum', emoji: '🌳' }, b: { word: 'Traum', emoji: '💭' } }
];

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateRhymeQuestion(recentWords = []) {
  const recentSet = new Set(recentWords.slice(-8));
  let pool = RHYME_PAIRS.filter((p) => !recentSet.has(p.a.word) && !recentSet.has(p.b.word));
  if (pool.length === 0) pool = RHYME_PAIRS;

  const pair = pool[Math.floor(Math.random() * pool.length)];
  const forward = Math.random() < 0.5;
  const promptItem = forward ? pair.a : pair.b;
  const targetItem = forward ? pair.b : pair.a;

  const usedGroups = new Set([pair.group]);
  const distractors = [];

  for (const other of shuffle(RHYME_PAIRS)) {
    if (usedGroups.has(other.group)) continue;
    usedGroups.add(other.group);
    const chosen = Math.random() < 0.5 ? other.a : other.b;
    distractors.push({ ...chosen, group: other.group });
    if (distractors.length >= 2) break;
  }

  const target = { ...targetItem, group: pair.group };
  const options = shuffle([target, ...distractors]);
  const correctIndex = options.findIndex((opt) => opt.word === target.word);

  return {
    group: pair.group,
    promptWord: promptItem.word,
    promptEmoji: promptItem.emoji,
    target,
    options,
    correctIndex,
    speakText: `Was reimt sich auf ${promptItem.word}?`
  };
}
