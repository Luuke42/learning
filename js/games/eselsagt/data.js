export const DONKEY_ACTIONS = [
  {
    id: 'ears',
    label: 'Ohren wackeln',
    emoji: '👂',
    command: 'Wackle mit den Ohren!',
    color: '#fce38a',
    freq: 523.25
  },
  {
    id: 'clap',
    label: 'Klatschen',
    emoji: '👏',
    command: 'Klatsch in die Hände!',
    color: '#f7b2c4',
    freq: 587.33
  },
  {
    id: 'jump',
    label: 'Hüpfen',
    emoji: '🦘',
    command: 'Hüpf einmal hoch!',
    color: '#b8e8c8',
    freq: 659.25
  },
  {
    id: 'wave',
    label: 'Winken',
    emoji: '👋',
    command: 'Winke fröhlich!',
    color: '#bce0fb',
    freq: 783.99
  },
  {
    id: 'spin',
    label: 'Drehen',
    emoji: '🔄',
    command: 'Dreh dich im Kreis!',
    color: '#dfc8fa',
    freq: 880.0
  }
];

export const ACTION_BY_ID = Object.fromEntries(DONKEY_ACTIONS.map((a) => [a.id, a]));

export function generateSimonCommand(difficulty = 'classic', recentIds = []) {
  const recentSet = new Set(recentIds.slice(-2));
  let pool = DONKEY_ACTIONS.filter((a) => !recentSet.has(a.id));
  if (pool.length === 0) pool = DONKEY_ACTIONS;

  const action = pool[Math.floor(Math.random() * pool.length)];
  const isSimonSays = difficulty === 'easy' ? true : Math.random() < 0.65;
  const promptText = isSimonSays ? `Esel sagt: ${action.command}` : action.command;

  return {
    action,
    isSimonSays,
    promptText,
    speakText: promptText
  };
}

export function extendSequence(prevIds = []) {
  const sequenceIds = ['ears', 'clap', 'jump', 'wave'];
  let candidates = sequenceIds;
  if (prevIds.length >= 2 && prevIds[prevIds.length - 1] === prevIds[prevIds.length - 2]) {
    candidates = sequenceIds.filter((id) => id !== prevIds[prevIds.length - 1]);
  }
  const nextId = candidates[Math.floor(Math.random() * candidates.length)];
  return [...prevIds, nextId];
}
