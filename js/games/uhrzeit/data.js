export const CLOCK_LEVELS = {
  full: { id: 'full', label: 'Volle Std.', stepMinutes: 60 },
  half: { id: 'half', label: 'Halbe Std.', stepMinutes: 30 },
  quarter: { id: 'quarter', label: 'Viertel', stepMinutes: 15 },
  five: { id: 'five', label: '5 Minuten', stepMinutes: 5 }
};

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

export function stepClockTime(hour12, minute, deltaMinutes) {
  const baseHour = ((hour12 % 12) + 12) % 12;
  const total = baseHour * 60 + minute + deltaMinutes;
  const norm = ((total % 720) + 720) % 720;
  const hour = Math.floor(norm / 60) || 12;
  const nextMinute = norm % 60;
  return { hour, minute: nextMinute };
}

export function formatGermanTime(hour12, minute) {
  const h = (((hour12 - 1) % 12) + 12) % 12 + 1;
  const nextH = h === 12 ? 1 : h + 1;
  const mm = String(minute).padStart(2, '0');
  const digital = `${h}:${mm}`;

  let spoken;
  if (minute === 0) {
    spoken = `${h} Uhr`;
  } else if (minute === 15) {
    spoken = `Viertel nach ${h}`;
  } else if (minute === 30) {
    spoken = `halb ${nextH}`;
  } else if (minute === 45) {
    spoken = `Viertel vor ${nextH}`;
  } else {
    spoken = `${h} Uhr ${mm}`;
  }

  const speakText = h === 1 && minute === 0 ? 'ein Uhr' : spoken;
  return {
    hour: h,
    minute,
    spoken,
    digital,
    speakText,
    key: `${h}:${mm}`
  };
}

function pickMinuteForLevel(level) {
  if (level === 'full') return 0;
  if (level === 'half') {
    return Math.random() < 0.65 ? 30 : 0;
  }
  if (level === 'quarter') {
    if (Math.random() < 0.75) {
      const quarters = [15, 30, 45];
      return quarters[randInt(0, quarters.length - 1)];
    }
    return 0;
  }
  return randInt(0, 11) * 5;
}

function getDistractorOffsets(level) {
  if (level === 'full') {
    return [-180, -120, -60, 60, 120, 180, 240];
  }
  if (level === 'half') {
    return [-60, 60, -30, 30, -120, 120];
  }
  if (level === 'quarter') {
    return [-15, 15, -30, 30, -60, 60, -45, 45];
  }
  return [-5, 5, -10, 10, -15, 15, -60, 60, -30, 30];
}

export function generateClockQuestion(level = 'full', recentKeys = []) {
  const safeLevel = CLOCK_LEVELS[level] ? level : 'full';
  const recentSet = new Set(recentKeys.slice(-6));

  let target = null;
  for (let attempt = 0; attempt < 24; attempt++) {
    const hour = randInt(1, 12);
    const minute = pickMinuteForLevel(safeLevel);
    const candidate = formatGermanTime(hour, minute);
    if (!recentSet.has(candidate.key) || attempt === 23) {
      target = candidate;
      break;
    }
  }

  const seenKeys = new Set([target.key]);
  const distractors = [];

  for (const offset of shuffle(getDistractorOffsets(safeLevel))) {
    const next = stepClockTime(target.hour, target.minute, offset);
    const formatted = formatGermanTime(next.hour, next.minute);
    if (!seenKeys.has(formatted.key)) {
      seenKeys.add(formatted.key);
      distractors.push(formatted);
      if (distractors.length >= 2) break;
    }
  }

  // Fallback safeguard
  while (distractors.length < 2) {
    const next = stepClockTime(target.hour, target.minute, (distractors.length + 1) * 60);
    const formatted = formatGermanTime(next.hour, next.minute);
    if (!seenKeys.has(formatted.key)) {
      seenKeys.add(formatted.key);
      distractors.push(formatted);
    } else {
      const alt = formatGermanTime((target.hour % 12) + 1, (target.minute + 15) % 60);
      seenKeys.add(alt.key);
      distractors.push(alt);
    }
  }

  const options = shuffle([target, distractors[0], distractors[1]]);
  const correctIndex = options.findIndex((opt) => opt.key === target.key);

  return {
    target,
    options,
    correctIndex
  };
}
