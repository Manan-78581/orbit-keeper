import { describe, expect, it } from 'vitest';
import { waves } from '../../src/data/waves';
import { WaveManager } from '../../src/systems/WaveManager';

describe('WaveManager', () => {
  it('starts at wave 1 and allows spawning', () => {
    const manager = new WaveManager(waves);

    expect(manager.getWaveNumber()).toBe(1);
    expect(manager.getWave()).toEqual(waves[0]);
    expect(manager.canSpawn()).toBe(true);
    expect(manager.isWaveCleared(0)).toBe(false);
  });

  it('stops allowing spawns once count meteors have spawned', () => {
    const manager = new WaveManager(waves);
    const wave1Count = manager.getWave().count;

    for (let i = 0; i < wave1Count; i += 1) {
      expect(manager.canSpawn()).toBe(true);
      manager.recordSpawn();
    }

    expect(manager.canSpawn()).toBe(false);
  });

  it('reports wave cleared only when all meteors spawned and activeMeteors is 0', () => {
    const manager = new WaveManager(waves);
    const wave1Count = manager.getWave().count;

    for (let i = 0; i < wave1Count; i += 1) {
      manager.recordSpawn();
    }

    expect(manager.isWaveCleared(2)).toBe(false);
    expect(manager.isWaveCleared(1)).toBe(false);
    expect(manager.isWaveCleared(0)).toBe(true);
  });

  it('advances to the next wave and resets spawn count', () => {
    const manager = new WaveManager(waves);
    const wave1Count = manager.getWave().count;

    for (let i = 0; i < wave1Count; i += 1) {
      manager.recordSpawn();
    }

    manager.nextWave();

    expect(manager.getWaveNumber()).toBe(2);
    expect(manager.getWave()).toEqual(waves[1]);
    expect(manager.canSpawn()).toBe(true);
    expect(manager.isWaveCleared(0)).toBe(false);
  });

  it('repeats wave 10 settings after wave 10 while wave number keeps increasing', () => {
    const manager = new WaveManager(waves);

    for (let w = 1; w < waves.length; w += 1) {
      manager.nextWave();
    }

    expect(manager.getWaveNumber()).toBe(10);
    expect(manager.getWave()).toEqual(waves[9]);

    manager.nextWave();
    expect(manager.getWaveNumber()).toBe(11);
    expect(manager.getWave()).toEqual(waves[9]);

    manager.nextWave();
    expect(manager.getWaveNumber()).toBe(12);
    expect(manager.getWave()).toEqual(waves[9]);
  });
});
