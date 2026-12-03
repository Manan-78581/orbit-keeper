import type { Wave } from '../data/waves';

export class WaveManager {
  private readonly waves: readonly Wave[];
  private waveNumber = 1;
  private spawnedInWave = 0;

  constructor(waves: readonly Wave[]) {
    if (waves.length === 0) {
      throw new Error('WaveManager requires at least one wave');
    }
    this.waves = waves;
  }

  getWaveNumber(): number {
    return this.waveNumber;
  }

  getWave(): Wave {
    const index = Math.min(this.waveNumber - 1, this.waves.length - 1);
    return this.waves[index];
  }

  canSpawn(): boolean {
    return this.spawnedInWave < this.getWave().count;
  }

  recordSpawn(): void {
    this.spawnedInWave += 1;
  }

  isWaveCleared(activeMeteors: number): boolean {
    return this.spawnedInWave >= this.getWave().count && activeMeteors === 0;
  }

  nextWave(): void {
    this.waveNumber += 1;
    this.spawnedInWave = 0;
  }
}
