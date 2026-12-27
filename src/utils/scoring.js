// src/utils/scoring.js — Grade 6 Missing Values scoring & star helpers

export function calcXP({ attempts = 1, hintsUsed = 0, streak = 0 }) {
  const base = attempts <= 1 ? 10 : 5;
  const hintPenalty = Math.min(hintsUsed * 2, 4);
  const streakBonus = streak >= 5 ? 5 : streak >= 3 ? 2 : 0;
  return Math.max(4, base - hintPenalty + streakBonus);
}

export function calcStarsNormalised(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}
