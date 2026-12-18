export const APPS = [
  {
    id: 'zesel',
    title: 'Zesels Autofahrt',
    subtitle: 'Rechnen & Wörter lernen',
    playable: true,
    route: '#/zesel',
    previewKind: 'zesel',
    accent: '#e8533f',
    modes: [
      { id: 'math', label: '➕ Rechnen' },
      { id: 'words', label: '🍌 Wörter' }
    ]
  },
  {
    id: 'eselsagt',
    title: 'Esel sagt!',
    subtitle: 'Zuhören & Mitmachen',
    playable: true,
    route: '#/eselsagt',
    previewKind: 'donkey',
    accent: '#d98998',
    modes: [
      { id: 'play', label: '🎀 Mitmachen' },
      { id: 'sequence', label: '🎵 Kette' }
    ]
  },
  {
    id: 'uhrzeit',
    title: 'Uhrzeit-Eule',
    subtitle: 'Die Uhr ablesen & stellen',
    playable: true,
    route: '#/uhrzeit',
    previewKind: 'owl',
    accent: '#a87046',
    modes: [
      { id: 'read', label: '🕐 Ablesen' },
      { id: 'set', label: '✋ Stellen' }
    ]
  },
  {
    id: 'buchstaben',
    title: 'Buchstaben-Wiese',
    subtitle: 'ABC & Anfangslaute',
    playable: true,
    route: '#/buchstaben',
    previewKind: 'meadow',
    accent: '#6dab4c',
    modes: [
      { id: 'initial', label: '🅰️ Anfang' },
      { id: 'case', label: '🔠 Groß/Klein' }
    ]
  },
  {
    id: 'igel',
    title: 'Einkaufs-Igel',
    subtitle: 'Münzen & Bezahlen',
    playable: true,
    route: '#/igel',
    previewKind: 'shop',
    accent: '#e8533f',
    modes: [
      { id: 'euro', label: '🪙 Euro' },
      { id: 'cent', label: '💶 Mit Cent' }
    ]
  },
  {
    id: 'biene',
    title: 'Reim-Biene',
    subtitle: 'Reimwörter finden',
    playable: true,
    route: '#/biene',
    previewKind: 'meadow',
    accent: '#e6b422',
    modes: [
      { id: 'rhyme', label: '🐝 Reimen' },
      { id: 'listen', label: '🔊 Hören' }
    ]
  },
  {
    id: 'fuchs',
    title: 'Klang-Fuchs',
    subtitle: 'Töne & Melodien',
    playable: true,
    route: '#/fuchs',
    previewKind: 'fox',
    accent: '#eb7538',
    modes: [
      { id: 'memory', label: '🎵 Nachspielen' },
      { id: 'free', label: '🎹 Frei' }
    ]
  },
  {
    id: 'schildkroete',
    title: 'Wege-Schildkröte',
    subtitle: 'Richtungen & Wege',
    playable: true,
    route: '#/schildkroete',
    previewKind: 'meadow',
    accent: '#539e4c',
    modes: [
      { id: 'step', label: '🥬 Direkt' },
      { id: 'plan', label: '🧭 Planen' }
    ]
  }
];
