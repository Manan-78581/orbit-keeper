import Phaser from 'phaser';
import { balance } from '../config/balance';
import { waves } from '../data/waves';
import { saveHighScore } from '../services/SaveService';
import { isAngleInArc } from '../systems/CollisionSystem';
import { WaveManager } from '../systems/WaveManager';
import { createRng } from '../utils/rng';

interface ActiveMeteor {
  shape: Phaser.GameObjects.Arc;
  shieldChecked: boolean;
  speed: number;
}

export class GameScene extends Phaser.Scene {
  private centerX = 0;
  private centerY = 0;
  private core: Phaser.GameObjects.Arc | null = null;
  private shieldGraphics: Phaser.GameObjects.Graphics | null = null;
  private shieldAngle = -Math.PI / 2;
  private hasPointerMoved = false;
  private rng: () => number = createRng(balance.runSeed);
  private waveManager = new WaveManager(waves);
  private meteors: ActiveMeteor[] = [];
  private spawnTimer: Phaser.Time.TimerEvent | null = null;
  private score = 0;
  private coreHealth: number = balance.coreMaxHealth;
  private hudText: Phaser.GameObjects.Text | null = null;
  private isGameOver = false;
  private isPaused = false;
  private pauseTexts: { text: Phaser.GameObjects.Text; offsetY: number }[] = [];

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.shieldAngle = -Math.PI / 2;
    this.hasPointerMoved = false;
    this.rng = createRng(balance.runSeed);
    this.waveManager = new WaveManager(waves);
    this.meteors = [];
    this.score = 0;
    this.coreHealth = balance.coreMaxHealth;
    this.isGameOver = false;
    this.isPaused = false;
    this.pauseTexts = [];

    this.updateCenter(this.scale.width, this.scale.height);
    this.core = this.add.circle(
      this.centerX,
      this.centerY,
      balance.coreRadius,
      0x22d3ee,
    );
    this.shieldGraphics = this.add.graphics();
    this.drawShield();

    this.hudText = this.add
      .text(16, 16, this.formatHudText(), {
        fontSize: '20px',
        color: '#ffffff',
      })
      .setDepth(10);

    this.createPauseTexts();
    this.startSpawnTimer();

    this.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerInput, this);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerInput, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.game.events.on(Phaser.Core.Events.BLUR, this.handlePause, this);
    this.game.events.on(Phaser.Core.Events.HIDDEN, this.handlePause, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
  }

  override update(_time: number, delta: number): void {
    if (this.isGameOver || this.isPaused) {
      return;
    }

    const dt = Math.min(delta / 1000, 0.1);

    this.updateShield(dt);
    this.updateMeteors(dt);
  }

  private updateShield(dt: number): void {
    const targetAngle = this.getTargetAngle();
    const diff = Phaser.Math.Angle.Wrap(targetAngle - this.shieldAngle);
    const factor = 1 - Math.exp(-balance.shieldFollowSpeed * dt);

    this.shieldAngle = Phaser.Math.Angle.Wrap(this.shieldAngle + diff * factor);
    this.drawShield();
  }

  private startSpawnTimer(): void {
    this.spawnTimer?.remove(false);
    this.spawnTimer = this.time.addEvent({
      delay: this.waveManager.getWave().spawnIntervalMs,
      callback: this.spawnMeteor,
      callbackScope: this,
      loop: true,
    });
  }

  private spawnMeteor(): void {
    if (!this.waveManager.canSpawn()) {
      return;
    }

    const angle = this.rng() * Math.PI * 2;
    const halfDiagonal = Math.hypot(this.scale.width, this.scale.height) / 2;
    const spawnDistance = halfDiagonal + 30;
    const x = this.centerX + Math.cos(angle) * spawnDistance;
    const y = this.centerY + Math.sin(angle) * spawnDistance;

    const shape = this.add.circle(x, y, balance.meteorRadius, 0xfb7185);
    this.meteors.push({
      shape,
      shieldChecked: false,
      speed: this.waveManager.getWave().speed,
    });
    this.waveManager.recordSpawn();
  }

  private updateMeteors(dt: number): void {
    const shieldArcRadians = Phaser.Math.DegToRad(balance.shieldArcDegrees);

    for (let i = this.meteors.length - 1; i >= 0; i -= 1) {
      const meteor = this.meteors[i];
      const dx = this.centerX - meteor.shape.x;
      const dy = this.centerY - meteor.shape.y;
      const distance = Math.hypot(dx, dy);

      if (distance > balance.coreRadius) {
        const step = meteor.speed * dt;
        meteor.shape.x += (dx / distance) * step;
        meteor.shape.y += (dy / distance) * step;
      }

      const nextDx = meteor.shape.x - this.centerX;
      const nextDy = meteor.shape.y - this.centerY;
      const nextDistance = Math.hypot(nextDx, nextDy);

      if (!meteor.shieldChecked && nextDistance <= balance.shieldRadius) {
        meteor.shieldChecked = true;
        const meteorAngle = Math.atan2(nextDy, nextDx);

        if (isAngleInArc(meteorAngle, this.shieldAngle, shieldArcRadians)) {
          meteor.shape.destroy();
          this.meteors.splice(i, 1);
          this.score += balance.scorePerBlock;
          this.updateHud();
          continue;
        }
      }

      if (nextDistance <= balance.coreRadius) {
        meteor.shape.destroy();
        this.meteors.splice(i, 1);
        if (this.coreHealth > 0) {
          this.coreHealth -= 1;
          this.updateHud();
          if (this.coreHealth === 0) {
            this.triggerGameOver();
            return;
          }
        }
      }
    }

    if (this.waveManager.isWaveCleared(this.meteors.length)) {
      this.waveManager.nextWave();
      this.updateHud();
      this.startSpawnTimer();
    }
  }

  private triggerGameOver(): void {
    if (this.isGameOver) {
      return;
    }
    this.isGameOver = true;

    this.spawnTimer?.remove(false);
    this.spawnTimer = null;
    this.clearMeteors();

    saveHighScore(this.score);
    this.scene.start('GameOverScene', { score: this.score });
  }

  private clearMeteors(): void {
    for (const meteor of this.meteors) {
      meteor.shape.destroy();
    }
    this.meteors = [];
  }

  private formatHudText(): string {
    return `Score: ${this.score}\nHealth: ${this.coreHealth}\nWave: ${this.waveManager.getWaveNumber()}`;
  }

  private updateHud(): void {
    this.hudText?.setText(this.formatHudText());
  }

  private getTargetAngle(): number {
    if (!this.hasPointerMoved) {
      return -Math.PI / 2;
    }
    const pointer = this.input.activePointer;
    return Math.atan2(pointer.y - this.centerY, pointer.x - this.centerX);
  }

  private drawShield(): void {
    if (!this.shieldGraphics) {
      return;
    }

    const halfArc = Phaser.Math.DegToRad(balance.shieldArcDegrees) / 2;
    const startAngle = this.shieldAngle - halfArc;
    const endAngle = this.shieldAngle + halfArc;

    this.shieldGraphics.clear();
    this.shieldGraphics.lineStyle(balance.shieldThickness, 0x2dd4bf);
    this.shieldGraphics.beginPath();
    this.shieldGraphics.arc(
      this.centerX,
      this.centerY,
      balance.shieldRadius,
      startAngle,
      endAngle,
      false,
    );
    this.shieldGraphics.strokePath();
  }

  private handlePointerInput(): void {
    this.hasPointerMoved = true;
  }

  private createPauseTexts(): void {
    const entries: { content: string; fontSize: string; offsetY: number }[] = [
      { content: 'Paused', fontSize: '40px', offsetY: -20 },
      { content: 'Tap or click to resume', fontSize: '20px', offsetY: 24 },
    ];

    this.pauseTexts = entries.map((entry) => {
      const text = this.add
        .text(this.centerX, this.centerY + entry.offsetY, entry.content, {
          fontSize: entry.fontSize,
          color: '#ffffff',
        })
        .setOrigin(0.5)
        .setDepth(20)
        .setVisible(false);
      return { text, offsetY: entry.offsetY };
    });
  }

  private setPauseTextsVisible(visible: boolean): void {
    for (const item of this.pauseTexts) {
      item.text.setVisible(visible);
    }
  }

  private positionPauseTexts(): void {
    for (const item of this.pauseTexts) {
      item.text.setPosition(this.centerX, this.centerY + item.offsetY);
    }
  }

  private handlePause(): void {
    if (this.isGameOver || this.isPaused) {
      return;
    }
    this.isPaused = true;

    if (this.spawnTimer) {
      this.spawnTimer.paused = true;
    }

    this.setPauseTextsVisible(true);
    this.input.once(Phaser.Input.Events.POINTER_DOWN, this.handleResume, this);
  }

  private handleResume(): void {
    if (!this.isPaused || this.isGameOver) {
      return;
    }
    this.isPaused = false;

    this.setPauseTextsVisible(false);
    if (this.spawnTimer) {
      this.spawnTimer.paused = false;
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.updateCenter(gameSize.width, gameSize.height);
    this.core?.setPosition(this.centerX, this.centerY);
    this.drawShield();
    this.positionPauseTexts();
  }

  private handleShutdown(): void {
    this.spawnTimer?.remove(false);
    this.spawnTimer = null;

    this.clearMeteors();

    for (const item of this.pauseTexts) {
      item.text.destroy();
    }
    this.pauseTexts = [];

    this.input.off(Phaser.Input.Events.POINTER_MOVE, this.handlePointerInput, this);
    this.input.off(Phaser.Input.Events.POINTER_DOWN, this.handlePointerInput, this);
    this.input.off(Phaser.Input.Events.POINTER_DOWN, this.handleResume, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.game.events.off(Phaser.Core.Events.BLUR, this.handlePause, this);
    this.game.events.off(Phaser.Core.Events.HIDDEN, this.handlePause, this);
  }

  private updateCenter(width: number, height: number): void {
    this.centerX = width / 2;
    this.centerY = height / 2;
  }
}
