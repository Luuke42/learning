export const APPS = [
  {
    id: 'zesel',
    title: 'Zesels Autofahrt',
    subtitle: 'Rechnen & Wörter lernen',
    playable: true,
    route: '#/zesel',
    accent: '#e8533f',
    modes: [
      { id: 'math', label: '➕ Rechnen' },
      { id: 'words', label: '🍌 Wörter' }
    ]
  },
  {
    id: 'buchstaben',
    title: 'Buchstaben-Wiese',
    subtitle: 'ABC entdecken',
    emoji: '🔤',
    playable: false,
    comingSoon: true
  },
  {
    id: 'uhrzeit',
    title: 'Uhrzeit-Eule',
    subtitle: 'Die Uhr lesen',
    emoji: '🦉',
    playable: false,
    comingSoon: true
  },
  {
    id: 'memory',
    title: 'Tier-Memory',
    subtitle: 'Paare finden',
    emoji: '🐾',
    playable: false,
    comingSoon: true
  }
];
