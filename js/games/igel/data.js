export const SHOP_ITEMS = [
  { name: 'Apfel', emoji: '🍎' },
  { name: 'Banane', emoji: '🍌' },
  { name: 'Brezel', emoji: '🥨' },
  { name: 'Eis', emoji: '🍦' },
  { name: 'Kuchen', emoji: '🎂' },
  { name: 'Karotte', emoji: '🥕' },
  { name: 'Erdbeere', emoji: '🍓' },
  { name: 'Buch', emoji: '📖' },
  { name: 'Ball', emoji: '⚽' },
  { name: 'Luftballon', emoji: '🎈' },
  { name: 'Geschenk', emoji: '🎁' },
  { name: 'Blume', emoji: '🌸' }
];

export const COIN_META = {
  10: { cents: 10, label: '10 ct', kind: 'brass' },
  20: { cents: 20, label: '20 ct', kind: 'brass' },
  50: { cents: 50, label: '50 ct', kind: 'brass' },
  100: { cents: 100, label: '1 €', kind: 'bicolor' },
  200: { cents: 200, label: '2 €', kind: 'bicolor2' },
  500: { cents: 500, label: '5 €', kind: 'bill' }
};

export function formatEuroCents(cents, showCents = false) {
  const safe = Math.max(0, Math.round(cents));
  if (safe % 100 === 0 && !showCents) {
    return `${safe / 100} €`;
  }
  const euros = Math.floor(safe / 100);
  const rem = String(safe % 100).padStart(2, '0');
  return `${euros},${rem} €`;
}

export function getCoinsForMode(mode = 'euro') {
  if (mode === 'cent') {
    return [10, 20, 50, 100, 200];
  }
  return [100, 200, 500];
}

export function generateShopTask(mode = 'euro', recentNames = []) {
  const recentSet = new Set(recentNames.slice(-5));
  let pool = SHOP_ITEMS.filter((item) => !recentSet.has(item.name));
  if (pool.length === 0) pool = SHOP_ITEMS;
  const item = pool[Math.floor(Math.random() * pool.length)];

  let priceCents;
  if (mode === 'cent') {
    const preferredRem = [20, 30, 50, 70, 80, 50, 60];
    const euros = Math.floor(Math.random() * 4); // 0..3 €
    const useMixed = Math.random() < 0.78 || euros === 0;
    const rem = useMixed
      ? preferredRem[Math.floor(Math.random() * preferredRem.length)]
      : 0;
    priceCents = Math.max(50, Math.min(450, euros * 100 + rem));
  } else {
    priceCents = (1 + Math.floor(Math.random() * 9)) * 100; // 1 € .. 9 €
  }

  const priceLabel = formatEuroCents(priceCents);
  return {
    item,
    priceCents,
    priceLabel,
    coins: getCoinsForMode(mode),
    speakText: `${item.name} kostet ${priceLabel.replace(',', ' Euro ').replace(' €', priceCents % 100 === 0 ? ' Euro' : ' Cent')}`
  };
}
