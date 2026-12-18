export const XYLO_BARS = [
  { id: 0, note: 'C', freq: 523.25, color: '#ff8274', label: '1' },
  { id: 1, note: 'D', freq: 587.33, color: '#ffb55a', label: '2' },
  { id: 2, note: 'E', freq: 659.25, color: '#ffe169', label: '3' },
  { id: 3, note: 'F', freq: 698.46, color: '#79d27c', label: '4' },
  { id: 4, note: 'G', freq: 783.99, color: '#6ec4f2', label: '5' },
  { id: 5, note: 'A', freq: 880.0, color: '#c49cf6', label: '6' }
];

export const MINI_SONG = [0, 1, 2, 3, 4, 4];

export function generateMelody(length = 2, barCount = 4) {
  const safeCount = Math.max(2, Math.min(XYLO_BARS.length, barCount));
  const safeLen = Math.max(1, length);
  const seq = [];

  for (let i = 0; i < safeLen; i++) {
    let candidates = Array.from({ length: safeCount }, (_, k) => k);
    if (seq.length >= 2 && seq[seq.length - 1] === seq[seq.length - 2]) {
      candidates = candidates.filter((c) => c !== seq[seq.length - 1]);
    }
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    seq.push(next);
  }
  return seq;
}
