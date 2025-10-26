import { TetrisGame } from './game.js';
import { GameState } from './types.js';

export class InputController {
  private game: TetrisGame;
  private keyRepeatDelay: number = 150;
  private keyRepeatRate: number = 50;
  private pressedKeys: Map<string, number> = new Map();
  private lastRepeatTime: Map<string, number> = new Map();

  constructor(game: TetrisGame) {
    this.game = game;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const key = event.key;

    // Prevent default for game keys
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' ', 'p', 'P'].includes(key)) {
      event.preventDefault();
    }

    // Handle game state changes
    if (key === ' ') {
      const state = this.game.getState();
      if (state === GameState.READY || state === GameState.GAME_OVER) {
        this.game.start();
        return;
      }
    }

    if (key === 'p' || key === 'P') {
      const state = this.game.getState();
      if (state === GameState.PLAYING) {
        this.game.pause();
        return;
      } else if (state === GameState.PAUSED) {
        this.game.resume();
        return;
      }
    }

    // Handle gameplay keys with repeat
    if (this.game.getState() === GameState.PLAYING) {
      const now = Date.now();

      // First press or check if we should repeat
      if (!this.pressedKeys.has(key)) {
        this.pressedKeys.set(key, now);
        this.lastRepeatTime.set(key, now);
        this.executeAction(key);
      } else {
        const pressTime = this.pressedKeys.get(key)!;
        const lastRepeat = this.lastRepeatTime.get(key)!;
        const timeSincePress = now - pressTime;
        const timeSinceRepeat = now - lastRepeat;

        // Allow repeat after delay
        if (
          timeSincePress >= this.keyRepeatDelay &&
          timeSinceRepeat >= this.keyRepeatRate
        ) {
          this.lastRepeatTime.set(key, now);
          this.executeAction(key);
        }
      }
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const key = event.key;
    this.pressedKeys.delete(key);
    this.lastRepeatTime.delete(key);
  }

  private executeAction(key: string): void {
    switch (key) {
      case 'ArrowLeft':
        this.game.moveLeft();
        break;
      case 'ArrowRight':
        this.game.moveRight();
        break;
      case 'ArrowDown':
        this.game.moveDown();
        break;
      case 'ArrowUp':
        this.game.rotate();
        break;
      case ' ':
        this.game.hardDrop();
        break;
    }
  }
}
