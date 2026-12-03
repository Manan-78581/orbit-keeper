import Phaser from 'phaser';
import { balance } from '../config/balance';
import { getHighScore } from '../services/SaveService';

interface GameOverData {
  score?: number;
}

export class GameOverScene extends Phaser.Scene {
  private score = 0;
  private restartTimer: Phaser.Time.TimerEvent | null = null;
  private texts: { text: Phaser.GameObjects.Text; offsetY: number }[] = [];

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: GameOverData): void {
    this.score = data.score ?? 0;
  }

  create(): void {
    this.restartTimer = null;
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;

    const entries: { content: string; fontSize: string; offsetY: number }[] = [
      { content: 'Game over', fontSize: '40px', offsetY: -54 },
      { content: `Score: ${this.score}`, fontSize: '24px', offsetY: -8 },
      { content: `Best: ${getHighScore()}`, fontSize: '22px', offsetY: 28 },
      { content: 'Tap or click to play again', fontSize: '18px', offsetY: 70 },
    ];

    this.texts = entries.map((entry) => {
      const text = this.add
        .text(centerX, centerY + entry.offsetY, entry.content, {
          fontSize: entry.fontSize,
          color: '#ffffff',
        })
        .setOrigin(0.5);
      return { text, offsetY: entry.offsetY };
    });

    this.restartTimer = this.time.delayedCall(balance.restartDelayMs, () => {
      this.input.once(Phaser.Input.Events.POINTER_DOWN, this.handleContinue, this);
    });

    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
  }

  private handleContinue(): void {
    this.scene.start('MenuScene');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const centerX = gameSize.width / 2;
    const centerY = gameSize.height / 2;

    for (const item of this.texts) {
      item.text.setPosition(centerX, centerY + item.offsetY);
    }
  }

  private handleShutdown(): void {
    this.restartTimer?.remove(false);
    this.restartTimer = null;
    this.input.off(Phaser.Input.Events.POINTER_DOWN, this.handleContinue, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.texts = [];
  }
}
