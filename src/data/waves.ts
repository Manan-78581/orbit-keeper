export interface Wave {
  readonly count: number;
  readonly speed: number;
  readonly spawnIntervalMs: number;
}

export const waves: readonly Wave[] = [
  { count: 8, speed: 90, spawnIntervalMs: 1100 },
  { count: 10, speed: 100, spawnIntervalMs: 1050 },
  { count: 12, speed: 110, spawnIntervalMs: 1000 },
  { count: 14, speed: 120, spawnIntervalMs: 950 },
  { count: 16, speed: 130, spawnIntervalMs: 900 },
  { count: 18, speed: 140, spawnIntervalMs: 850 },
  { count: 20, speed: 150, spawnIntervalMs: 800 },
  { count: 22, speed: 160, spawnIntervalMs: 750 },
  { count: 24, speed: 170, spawnIntervalMs: 700 },
  { count: 26, speed: 180, spawnIntervalMs: 650 },
];
