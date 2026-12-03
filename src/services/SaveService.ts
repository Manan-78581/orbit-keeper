const HIGH_SCORE_KEY = 'orbitKeeper.highScore';

export function getHighScore(): number {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    if (raw === null || raw.trim() === '') {
      return 0;
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return 0;
    }

    return parsed;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): void {
  if (!Number.isFinite(score) || score <= getHighScore()) {
    return;
  }

  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // Ignore storage write errors (e.g., private browsing or quota limits).
  }
}
