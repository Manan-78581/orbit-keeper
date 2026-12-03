import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  private titleText: Phaser.GameObjects.Text | null = null;
  private playButton: Phaser.GameObjects.Text | null = null;

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;

    this.titleText = this.add
      .text(centerX, centerY - 36, 'Orbit Keeper', {
        fontSize: '48px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.playButton = this.add
      .text(centerX, centerY + 36, 'Play', {
        fontSize: '28px',
        color: '#22d3ee',
        padding: { x: 24, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.playButton.once(
      Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN,
      this.handlePlay,
      this,
    );
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
  }

  private handlePlay(): void {
    this.scene.start('GameScene');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const centerX = gameSize.width / 2;
    const centerY = gameSize.height / 2;

    this.titleText?.setPosition(centerX, centerY - 36);
    this.playButton?.setPosition(centerX, centerY + 36);
  }

  private handleShutdown(): void {
    this.playButton?.off(
      Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN,
      this.handlePlay,
      this,
    );
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.titleText = null;
    this.playButton = null;
  }
}
