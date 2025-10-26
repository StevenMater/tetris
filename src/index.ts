import { TetrisGame } from './game.js';
import { GameRenderer } from './renderer.js';
import { InputController } from './input.js';
import { GameState } from './types.js';

class TetrisApp {
  private game: TetrisGame;
  private renderer: GameRenderer;
  private inputController: InputController;
  private scoreElement: HTMLElement;
  private levelElement: HTMLElement;
  private linesElement: HTMLElement;

  constructor() {
    // Get canvas elements
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const previewCanvas = document.getElementById('preview-canvas') as HTMLCanvasElement;

    if (!canvas || !previewCanvas) {
      throw new Error('Canvas elements not found');
    }

    // Get info elements
    this.scoreElement = document.getElementById('score')!;
    this.levelElement = document.getElementById('level')!;
    this.linesElement = document.getElementById('lines')!;

    // Initialize game
    this.game = new TetrisGame();
    this.renderer = new GameRenderer(canvas, previewCanvas, this.game);
    this.inputController = new InputController(this.game);

    // Start render loop
    this.startRenderLoop();

    // Show initial message
    this.showInstructions();
  }

  private startRenderLoop(): void {
    const loop = () => {
      this.renderer.render();
      this.updateInfo();
      requestAnimationFrame(loop);
    };
    loop();
  }

  private updateInfo(): void {
    this.scoreElement.textContent = this.game.getScore().toString();
    this.levelElement.textContent = this.game.getLevel().toString();
    this.linesElement.textContent = this.game.getLines().toString();
  }

  private showInstructions(): void {
    console.log('Tetris Controls:');
    console.log('  ← → : Move left/right');
    console.log('  ↓   : Move down (soft drop)');
    console.log('  ↑   : Rotate');
    console.log('  SPACE : Hard drop');
    console.log('  P   : Pause/Resume');
    console.log('');
    console.log('Press SPACE to start!');
  }
}

// Initialize app when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  new TetrisApp();
});
