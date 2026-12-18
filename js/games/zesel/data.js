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
  easy: { id: 'easy', label: 'Kurze Wörter' },
  all: { id: 'all', label: 'Alle Wörter' }
};

export const WORD_BANK = [
  // Fruits (14)
  { word: 'Banane', emoji: '🍌', tier: 'easy', group: 'fruit' },
  { word: 'Apfel', emoji: '🍎', tier: 'easy', group: 'fruit' },
  { word: 'Birne', emoji: '🍐', tier: 'easy', group: 'fruit' },
  { word: 'Orange', emoji: '🍊', tier: 'easy', group: 'fruit' },
  { word: 'Melone', emoji: '🍉', tier: 'easy', group: 'fruit' },
  { word: 'Kiwi', emoji: '🥝', tier: 'easy', group: 'fruit' },
  { word: 'Erdbeere', emoji: '🍓', tier: 'all', group: 'fruit' },
  { word: 'Kirsche', emoji: '🍒', tier: 'all', group: 'fruit' },
  { word: 'Trauben', emoji: '🍇', tier: 'all', group: 'fruit' },
  { word: 'Zitrone', emoji: '🍋', tier: 'all', group: 'fruit' },
  { word: 'Ananas', emoji: '🍍', tier: 'all', group: 'fruit' },
  { word: 'Pfirsich', emoji: '🍑', tier: 'all', group: 'fruit' },
  { word: 'Mango', emoji: '🥭', tier: 'all', group: 'fruit' },
  { word: 'Kokosnuss', emoji: '🥥', tier: 'all', group: 'fruit' },

  // Vegetables (14)
  { word: 'Tomate', emoji: '🍅', tier: 'easy', group: 'veg' },
  { word: 'Mais', emoji: '🌽', tier: 'easy', group: 'veg' },
  { word: 'Pilz', emoji: '🍄', tier: 'easy', group: 'veg' },
  { word: 'Salat', emoji: '🥬', tier: 'easy', group: 'veg' },
  { word: 'Karotte', emoji: '🥕', tier: 'all', group: 'veg' },
  { word: 'Kartoffel', emoji: '🥔', tier: 'all', group: 'veg' },
  { word: 'Gurke', emoji: '🥒', tier: 'all', group: 'veg' },
  { word: 'Brokkoli', emoji: '🥦', tier: 'all', group: 'veg' },
  { word: 'Zwiebel', emoji: '🧅', tier: 'all', group: 'veg' },
  { word: 'Knoblauch', emoji: '🧄', tier: 'all', group: 'veg' },
  { word: 'Chili', emoji: '🌶️', tier: 'all', group: 'veg' },
  { word: 'Aubergine', emoji: '🍆', tier: 'all', group: 'veg' },
  { word: 'Avocado', emoji: '🥑', tier: 'all', group: 'veg' },
  { word: 'Erdnuss', emoji: '🥜', tier: 'all', group: 'veg' },

  // Sweets & Bakery (14)
  { word: 'Eis', emoji: '🍦', tier: 'easy', group: 'sweet' },
  { word: 'Kuchen', emoji: '🎂', tier: 'easy', group: 'sweet' },
  { word: 'Torte', emoji: '🍰', tier: 'easy', group: 'sweet' },
  { word: 'Donut', emoji: '🍩', tier: 'easy', group: 'sweet' },
  { word: 'Keks', emoji: '🍪', tier: 'easy', group: 'sweet' },
  { word: 'Bonbon', emoji: '🍬', tier: 'easy', group: 'sweet' },
  { word: 'Honig', emoji: '🍯', tier: 'easy', group: 'sweet' },
  { word: 'Schokolade', emoji: '🍫', tier: 'all', group: 'sweet' },
  { word: 'Lutscher', emoji: '🍭', tier: 'all', group: 'sweet' },
  { word: 'Muffin', emoji: '🧁', tier: 'all', group: 'sweet' },
  { word: 'Pfannkuchen', emoji: '🥞', tier: 'all', group: 'sweet' },
  { word: 'Waffel', emoji: '🧇', tier: 'all', group: 'sweet' },
  { word: 'Eisbecher', emoji: '🍨', tier: 'all', group: 'sweet' },
  { word: 'Pudding', emoji: '🍮', tier: 'all', group: 'sweet' },

  // Food & Drinks (16)
  { word: 'Brot', emoji: '🍞', tier: 'easy', group: 'food' },
  { word: 'Käse', emoji: '🧀', tier: 'easy', group: 'food' },
  { word: 'Pizza', emoji: '🍕', tier: 'easy', group: 'food' },
  { word: 'Burger', emoji: '🍔', tier: 'easy', group: 'food' },
  { word: 'Ei', emoji: '🥚', tier: 'easy', group: 'food' },
  { word: 'Reis', emoji: '🍚', tier: 'easy', group: 'food' },
  { word: 'Milch', emoji: '🥛', tier: 'easy', group: 'food' },
  { word: 'Tee', emoji: '🍵', tier: 'easy', group: 'food' },
  { word: 'Brezel', emoji: '🥨', tier: 'all', group: 'food' },
  { word: 'Pommes', emoji: '🍟', tier: 'all', group: 'food' },
  { word: 'Wurst', emoji: '🌭', tier: 'all', group: 'food' },
  { word: 'Suppe', emoji: '🥣', tier: 'all', group: 'food' },
  { word: 'Nudeln', emoji: '🍝', tier: 'all', group: 'food' },
  { word: 'Hörnchen', emoji: '🥐', tier: 'all', group: 'food' },
  { word: 'Baguette', emoji: '🥖', tier: 'all', group: 'food' },
  { word: 'Saft', emoji: '🧃', tier: 'all', group: 'food' },

  // Pets (8)
  { word: 'Hund', emoji: '🐶', tier: 'easy', group: 'pet' },
  { word: 'Katze', emoji: '🐱', tier: 'easy', group: 'pet' },
  { word: 'Maus', emoji: '🐭', tier: 'easy', group: 'pet' },
  { word: 'Hase', emoji: '🐰', tier: 'easy', group: 'pet' },
  { word: 'Hamster', emoji: '🐹', tier: 'all', group: 'pet' },
  { word: 'Schildkröte', emoji: '🐢', tier: 'all', group: 'pet' },
  { word: 'Papagei', emoji: '🦜', tier: 'all', group: 'pet' },
  { word: 'Kaninchen', emoji: '🐇', tier: 'all', group: 'pet' },

  // Farm Animals (10)
  { word: 'Kuh', emoji: '🐮', tier: 'easy', group: 'farm' },
  { word: 'Pferd', emoji: '🐴', tier: 'easy', group: 'farm' },
  { word: 'Schaf', emoji: '🐑', tier: 'easy', group: 'farm' },
  { word: 'Huhn', emoji: '🐔', tier: 'easy', group: 'farm' },
  { word: 'Hahn', emoji: '🐓', tier: 'easy', group: 'farm' },
  { word: 'Ente', emoji: '🦆', tier: 'easy', group: 'farm' },
  { word: 'Schwein', emoji: '🐷', tier: 'all', group: 'farm' },
  { word: 'Ziege', emoji: '🐐', tier: 'all', group: 'farm' },
  { word: 'Küken', emoji: '🐥', tier: 'all', group: 'farm' },
  { word: 'Schwan', emoji: '🦢', tier: 'all', group: 'farm' },

  // Wild Animals (24)
  { word: 'Bär', emoji: '🐻', tier: 'easy', group: 'wild' },
  { word: 'Löwe', emoji: '🦁', tier: 'easy', group: 'wild' },
  { word: 'Tiger', emoji: '🐯', tier: 'easy', group: 'wild' },
  { word: 'Affe', emoji: '🐵', tier: 'easy', group: 'wild' },
  { word: 'Fuchs', emoji: '🦊', tier: 'easy', group: 'wild' },
  { word: 'Wolf', emoji: '🐺', tier: 'easy', group: 'wild' },
  { word: 'Zebra', emoji: '🦓', tier: 'easy', group: 'wild' },
  { word: 'Koala', emoji: '🐨', tier: 'easy', group: 'wild' },
  { word: 'Panda', emoji: '🐼', tier: 'easy', group: 'wild' },
  { word: 'Igel', emoji: '🦔', tier: 'easy', group: 'wild' },
  { word: 'Frosch', emoji: '🐸', tier: 'easy', group: 'wild' },
  { word: 'Dino', emoji: '🦖', tier: 'easy', group: 'wild' },
  { word: 'Elefant', emoji: '🐘', tier: 'all', group: 'wild' },
  { word: 'Giraffe', emoji: '🦒', tier: 'all', group: 'wild' },
  { word: 'Kamel', emoji: '🐪', tier: 'all', group: 'wild' },
  { word: 'Känguru', emoji: '🦘', tier: 'all', group: 'wild' },
  { word: 'Hirsch', emoji: '🦌', tier: 'all', group: 'wild' },
  { word: 'Nashorn', emoji: '🦏', tier: 'all', group: 'wild' },
  { word: 'Nilpferd', emoji: '🦛', tier: 'all', group: 'wild' },
  { word: 'Krokodil', emoji: '🐊', tier: 'all', group: 'wild' },
  { word: 'Schlange', emoji: '🐍', tier: 'all', group: 'wild' },
  { word: 'Eichhörnchen', emoji: '🐿️', tier: 'all', group: 'wild' },
  { word: 'Dinosaurier', emoji: '🦕', tier: 'all', group: 'wild' },
  { word: 'Faultier', emoji: '🦥', tier: 'all', group: 'wild' },

  // Sea Animals (11)
  { word: 'Fisch', emoji: '🐟', tier: 'easy', group: 'sea' },
  { word: 'Wal', emoji: '🐳', tier: 'easy', group: 'sea' },
  { word: 'Hai', emoji: '🦈', tier: 'easy', group: 'sea' },
  { word: 'Krebs', emoji: '🦀', tier: 'easy', group: 'sea' },
  { word: 'Delfin', emoji: '🐬', tier: 'all', group: 'sea' },
  { word: 'Oktopus', emoji: '🐙', tier: 'all', group: 'sea' },
  { word: 'Garnele', emoji: '🦐', tier: 'all', group: 'sea' },
  { word: 'Kugelfisch', emoji: '🐡', tier: 'all', group: 'sea' },
  { word: 'Tropenfisch', emoji: '🐠', tier: 'all', group: 'sea' },
  { word: 'Muschel', emoji: '🐚', tier: 'all', group: 'sea' },
  { word: 'Hummer', emoji: '🦞', tier: 'all', group: 'sea' },

  // Birds & Flyers (8)
  { word: 'Eule', emoji: '🦉', tier: 'easy', group: 'bird' },
  { word: 'Vogel', emoji: '🐦', tier: 'easy', group: 'bird' },
  { word: 'Adler', emoji: '🦅', tier: 'all', group: 'bird' },
  { word: 'Pinguin', emoji: '🐧', tier: 'all', group: 'bird' },
  { word: 'Flamingo', emoji: '🦩', tier: 'all', group: 'bird' },
  { word: 'Pfau', emoji: '🦚', tier: 'all', group: 'bird' },
  { word: 'Taube', emoji: '🕊️', tier: 'all', group: 'bird' },
  { word: 'Fledermaus', emoji: '🦇', tier: 'all', group: 'bird' },

  // Bugs & Tiny Critters (10)
  { word: 'Biene', emoji: '🐝', tier: 'easy', group: 'bug' },
  { word: 'Raupe', emoji: '🐛', tier: 'easy', group: 'bug' },
  { word: 'Schmetterling', emoji: '🦋', tier: 'all', group: 'bug' },
  { word: 'Marienkäfer', emoji: '🐞', tier: 'all', group: 'bug' },
  { word: 'Ameise', emoji: '🐜', tier: 'all', group: 'bug' },
  { word: 'Schnecke', emoji: '🐌', tier: 'all', group: 'bug' },
  { word: 'Spinne', emoji: '🕷️', tier: 'all', group: 'bug' },
  { word: 'Mücke', emoji: '🦟', tier: 'all', group: 'bug' },
  { word: 'Skorpion', emoji: '🦂', tier: 'all', group: 'bug' },
  { word: 'Grille', emoji: '🦗', tier: 'all', group: 'bug' },

  // Road Vehicles (12)
  { word: 'Auto', emoji: '🚗', tier: 'easy', group: 'vehicle' },
  { word: 'Bus', emoji: '🚌', tier: 'easy', group: 'vehicle' },
  { word: 'Taxi', emoji: '🚕', tier: 'easy', group: 'vehicle' },
  { word: 'Fahrrad', emoji: '🚲', tier: 'all', group: 'vehicle' },
  { word: 'Roller', emoji: '🛴', tier: 'all', group: 'vehicle' },
  { word: 'Motorrad', emoji: '🏍️', tier: 'all', group: 'vehicle' },
  { word: 'Polizei', emoji: '🚓', tier: 'all', group: 'vehicle' },
  { word: 'Feuerwehr', emoji: '🚒', tier: 'all', group: 'vehicle' },
  { word: 'Krankenwagen', emoji: '🚑', tier: 'all', group: 'vehicle' },
  { word: 'Lastwagen', emoji: '🚚', tier: 'all', group: 'vehicle' },
  { word: 'Traktor', emoji: '🚜', tier: 'all', group: 'vehicle' },
  { word: 'Rennwagen', emoji: '🏎️', tier: 'all', group: 'vehicle' },

  // Rail (4)
  { word: 'Zug', emoji: '🚆', tier: 'easy', group: 'rail' },
  { word: 'Eisenbahn', emoji: '🚂', tier: 'all', group: 'rail' },
  { word: 'Straßenbahn', emoji: '🚊', tier: 'all', group: 'rail' },
  { word: 'U-Bahn', emoji: '🚇', tier: 'all', group: 'rail' },

  // Air & Space Craft (5)
  { word: 'UFO', emoji: '🛸', tier: 'easy', group: 'air' },
  { word: 'Flugzeug', emoji: '✈️', tier: 'all', group: 'air' },
  { word: 'Hubschrauber', emoji: '🚁', tier: 'all', group: 'air' },
  { word: 'Rakete', emoji: '🚀', tier: 'all', group: 'air' },
  { word: 'Fallschirm', emoji: '🪂', tier: 'all', group: 'air' },

  // Watercraft (4)
  { word: 'Boot', emoji: '⛵', tier: 'easy', group: 'watercraft' },
  { word: 'Schiff', emoji: '🚢', tier: 'easy', group: 'watercraft' },
  { word: 'Kanu', emoji: '🛶', tier: 'easy', group: 'watercraft' },
  { word: 'Schnellboot', emoji: '🚤', tier: 'all', group: 'watercraft' },

  // Weather & Sky (10)
  { word: 'Sonne', emoji: '☀️', tier: 'easy', group: 'weather' },
  { word: 'Mond', emoji: '🌙', tier: 'easy', group: 'weather' },
  { word: 'Stern', emoji: '⭐', tier: 'easy', group: 'weather' },
  { word: 'Wolke', emoji: '☁️', tier: 'easy', group: 'weather' },
  { word: 'Regen', emoji: '🌧️', tier: 'easy', group: 'weather' },
  { word: 'Blitz', emoji: '⚡', tier: 'easy', group: 'weather' },
  { word: 'Regenbogen', emoji: '🌈', tier: 'all', group: 'weather' },
  { word: 'Schneeflocke', emoji: '❄️', tier: 'all', group: 'weather' },
  { word: 'Schneemann', emoji: '⛄', tier: 'all', group: 'weather' },
  { word: 'Tornado', emoji: '🌪️', tier: 'all', group: 'weather' },

  // Space (3)
  { word: 'Erde', emoji: '🌍', tier: 'easy', group: 'space' },
  { word: 'Planet', emoji: '🪐', tier: 'all', group: 'space' },
  { word: 'Komet', emoji: '☄️', tier: 'all', group: 'space' },

  // Plants (10)
  { word: 'Baum', emoji: '🌳', tier: 'easy', group: 'plant' },
  { word: 'Tanne', emoji: '🌲', tier: 'easy', group: 'plant' },
  { word: 'Palme', emoji: '🌴', tier: 'easy', group: 'plant' },
  { word: 'Blume', emoji: '🌸', tier: 'easy', group: 'plant' },
  { word: 'Rose', emoji: '🌹', tier: 'easy', group: 'plant' },
  { word: 'Tulpe', emoji: '🌷', tier: 'easy', group: 'plant' },
  { word: 'Blatt', emoji: '🍁', tier: 'easy', group: 'plant' },
  { word: 'Kaktus', emoji: '🌵', tier: 'all', group: 'plant' },
  { word: 'Sonnenblume', emoji: '🌻', tier: 'all', group: 'plant' },
  { word: 'Kleeblatt', emoji: '🍀', tier: 'all', group: 'plant' },

  // Nature Landmarks (5)
  { word: 'Berg', emoji: '⛰️', tier: 'easy', group: 'nature' },
  { word: 'Welle', emoji: '🌊', tier: 'easy', group: 'nature' },
  { word: 'Feuer', emoji: '🔥', tier: 'easy', group: 'nature' },
  { word: 'Vulkan', emoji: '🌋', tier: 'all', group: 'nature' },
  { word: 'Insel', emoji: '🏝️', tier: 'all', group: 'nature' },

  // Clothing (12)
  { word: 'Schuh', emoji: '👞', tier: 'easy', group: 'clothing' },
  { word: 'Hose', emoji: '👖', tier: 'easy', group: 'clothing' },
  { word: 'Kleid', emoji: '👗', tier: 'easy', group: 'clothing' },
  { word: 'Mütze', emoji: '🧢', tier: 'easy', group: 'clothing' },
  { word: 'Hut', emoji: '👒', tier: 'easy', group: 'clothing' },
  { word: 'Turnschuh', emoji: '👟', tier: 'all', group: 'clothing' },
  { word: 'Stiefel', emoji: '🥾', tier: 'all', group: 'clothing' },
  { word: 'Socken', emoji: '🧦', tier: 'all', group: 'clothing' },
  { word: 'T-Shirt', emoji: '👕', tier: 'all', group: 'clothing' },
  { word: 'Mantel', emoji: '🧥', tier: 'all', group: 'clothing' },
  { word: 'Handschuh', emoji: '🧤', tier: 'all', group: 'clothing' },
  { word: 'Brille', emoji: '👓', tier: 'all', group: 'clothing' },

  // Music (8)
  { word: 'Gitarre', emoji: '🎸', tier: 'all', group: 'music' },
  { word: 'Klavier', emoji: '🎹', tier: 'all', group: 'music' },
  { word: 'Trommel', emoji: '🥁', tier: 'all', group: 'music' },
  { word: 'Trompete', emoji: '🎺', tier: 'all', group: 'music' },
  { word: 'Geige', emoji: '🎻', tier: 'all', group: 'music' },
  { word: 'Saxophon', emoji: '🎷', tier: 'all', group: 'music' },
  { word: 'Mikrofon', emoji: '🎤', tier: 'all', group: 'music' },
  { word: 'Kopfhörer', emoji: '🎧', tier: 'all', group: 'music' },

  // Sport (8)
  { word: 'Ball', emoji: '⚽', tier: 'easy', group: 'sport' },
  { word: 'Ski', emoji: '🎿', tier: 'easy', group: 'sport' },
  { word: 'Pokal', emoji: '🏆', tier: 'easy', group: 'sport' },
  { word: 'Basketball', emoji: '🏀', tier: 'all', group: 'sport' },
  { word: 'Tennis', emoji: '🎾', tier: 'all', group: 'sport' },
  { word: 'Tischtennis', emoji: '🏓', tier: 'all', group: 'sport' },
  { word: 'Schlitten', emoji: '🛷', tier: 'all', group: 'sport' },
  { word: 'Medaille', emoji: '🏅', tier: 'all', group: 'sport' },

  // School & Art (7)
  { word: 'Buch', emoji: '📖', tier: 'easy', group: 'school' },
  { word: 'Stift', emoji: '✏️', tier: 'easy', group: 'school' },
  { word: 'Bücher', emoji: '📚', tier: 'all', group: 'school' },
  { word: 'Pinsel', emoji: '🖌️', tier: 'all', group: 'school' },
  { word: 'Schere', emoji: '✂️', tier: 'all', group: 'school' },
  { word: 'Lineal', emoji: '📏', tier: 'all', group: 'school' },
  { word: 'Rucksack', emoji: '🎒', tier: 'all', group: 'school' },

  // Home & Buildings (10)
  { word: 'Haus', emoji: '🏠', tier: 'easy', group: 'home' },
  { word: 'Burg', emoji: '🏰', tier: 'easy', group: 'home' },
  { word: 'Zelt', emoji: '⛺', tier: 'easy', group: 'home' },
  { word: 'Bett', emoji: '🛏️', tier: 'easy', group: 'home' },
  { word: 'Lampe', emoji: '💡', tier: 'easy', group: 'home' },
  { word: 'Tür', emoji: '🚪', tier: 'easy', group: 'home' },
  { word: 'Uhr', emoji: '⏰', tier: 'easy', group: 'home' },
  { word: 'Stuhl', emoji: '🪑', tier: 'all', group: 'home' },
  { word: 'Badewanne', emoji: '🛁', tier: 'all', group: 'home' },
  { word: 'Schlüssel', emoji: '🔑', tier: 'all', group: 'home' },

  // Toys & Fun (9)
  { word: 'Teddy', emoji: '🧸', tier: 'easy', group: 'toy' },
  { word: 'Luftballon', emoji: '🎈', tier: 'all', group: 'toy' },
  { word: 'Geschenk', emoji: '🎁', tier: 'all', group: 'toy' },
  { word: 'Puzzle', emoji: '🧩', tier: 'all', group: 'toy' },
  { word: 'Würfel', emoji: '🎲', tier: 'all', group: 'toy' },
  { word: 'Drachen', emoji: '🪁', tier: 'all', group: 'toy' },
  { word: 'Jojo', emoji: '🪀', tier: 'all', group: 'toy' },
  { word: 'Karussell', emoji: '🎠', tier: 'all', group: 'toy' },
  { word: 'Riesenrad', emoji: '🎡', tier: 'all', group: 'toy' },

  // Body (7)
  { word: 'Hand', emoji: '✋', tier: 'easy', group: 'body' },
  { word: 'Fuß', emoji: '🦶', tier: 'easy', group: 'body' },
  { word: 'Auge', emoji: '👁️', tier: 'easy', group: 'body' },
  { word: 'Ohr', emoji: '👂', tier: 'easy', group: 'body' },
  { word: 'Nase', emoji: '👃', tier: 'easy', group: 'body' },
  { word: 'Zahn', emoji: '🦷', tier: 'easy', group: 'body' },
  { word: 'Herz', emoji: '❤️', tier: 'easy', group: 'body' },

  // Fantasy & Royals (6)
  { word: 'Krone', emoji: '👑', tier: 'easy', group: 'fantasy' },
  { word: 'Geist', emoji: '👻', tier: 'easy', group: 'fantasy' },
  { word: 'Fee', emoji: '🧚', tier: 'easy', group: 'fantasy' },
  { word: 'Einhorn', emoji: '🦄', tier: 'all', group: 'fantasy' },
  { word: 'Drache', emoji: '🐉', tier: 'all', group: 'fantasy' },
  { word: 'Roboter', emoji: '🤖', tier: 'all', group: 'fantasy' },

  // Tools & Everyday Objects (8)
  { word: 'Lupe', emoji: '🔍', tier: 'easy', group: 'tool' },
  { word: 'Hammer', emoji: '🔨', tier: 'all', group: 'tool' },
  { word: 'Axt', emoji: '🪓', tier: 'all', group: 'tool' },
  { word: 'Taschenlampe', emoji: '🔦', tier: 'all', group: 'tool' },
  { word: 'Kamera', emoji: '📷', tier: 'all', group: 'tool' },
  { word: 'Telefon', emoji: '📞', tier: 'all', group: 'tool' },
  { word: 'Regenschirm', emoji: '☂️', tier: 'all', group: 'tool' },
  { word: 'Magnet', emoji: '🧲', tier: 'all', group: 'tool' }
];

export function getWordPool(tier = 'all') {
  return tier === 'easy' ? WORD_BANK.filter((item) => item.tier === 'easy') : WORD_BANK;
}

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

export function generateWordQuestion(
  tier = 'all',
  usedWords = [],
  avoidLane = null,
  recentOptionEmojis = []
) {
  const pool = getWordPool(tier);
  const usedList = Array.from(usedWords);
  const usedSet = new Set(usedList);
  let freshPool = pool.filter((item) => !usedSet.has(item.word));
  let cycleReset = false;

  if (freshPool.length === 0) {
    cycleReset = true;
    const cooldown = Math.min(20, Math.floor(pool.length / 2));
    const recentTail = new Set(usedList.slice(-cooldown));
    freshPool = pool.filter((item) => !recentTail.has(item.word));
    if (freshPool.length === 0) {
      freshPool = pool;
    }
  }

  const target = freshPool[randInt(0, freshPool.length - 1)];
  const usedGroups = new Set([target.group]);
  const recentEmojiSet = new Set(Array.from(recentOptionEmojis).slice(-6));
  const distractors = [];
  const shuffledBank = shuffle(WORD_BANK);

  // Pass 1: fresh emoji + distinct group
  for (const item of shuffledBank) {
    if (item.word === target.word || item.emoji === target.emoji) continue;
    if (!usedGroups.has(item.group) && !recentEmojiSet.has(item.emoji)) {
      distractors.push(item);
      usedGroups.add(item.group);
      if (distractors.length === 2) break;
    }
  }

  // Pass 2: distinct group (allow recently seen distractor emoji if needed)
  if (distractors.length < 2) {
    for (const item of shuffledBank) {
      if (item.word === target.word || item.emoji === target.emoji || distractors.includes(item)) {
        continue;
      }
      if (!usedGroups.has(item.group)) {
        distractors.push(item);
        usedGroups.add(item.group);
        if (distractors.length === 2) break;
      }
    }
  }

  // Pass 3: safeguard any distinct word/emoji
  if (distractors.length < 2) {
    for (const item of shuffledBank) {
      if (item.word !== target.word && item.emoji !== target.emoji && !distractors.includes(item)) {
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
    word: target.word,
    cycleReset
  };
}
