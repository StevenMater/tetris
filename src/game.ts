import { GameBoard } from './board.js';
import { TetrominoFactory, TetrominoController } from './tetromino.js';
import { Tetromino, GameState, GameConfig, DEFAULT_CONFIG } from './types.js';

export class TetrisGame {
  private board: GameBoard;
  private currentTetromino: Tetromino | null = null;
  private nextTetromino: Tetromino | null = null;
  private state: GameState = GameState.READY;
  private score: number = 0;
  private level: number = 1;
  private lines: number = 0;
  private config: GameConfig;
  private dropTimer: number | null = null;
  private lastDropTime: number = 0;
  private dropInterval: number;

  constructor(config: Partial<GameConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.board = new GameBoard(this.config.boardWidth, this.config.boardHeight);
    this.dropInterval = this.config.initialSpeed;
  }

  public start(): void {
    if (this.state === GameState.READY || this.state === GameState.GAME_OVER) {
      this.reset();
      this.state = GameState.PLAYING;
      this.spawnTetromino();
      this.startGameLoop();
    }
  }

  public pause(): void {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      this.stopGameLoop();
    }
  }

  public resume(): void {
    if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      this.startGameLoop();
    }
  }

  public moveLeft(): boolean {
    if (this.state !== GameState.PLAYING || !this.currentTetromino) return false;

    const moved = TetrominoController.moveLeft(this.currentTetromino);
    if (this.board.isValidPosition(moved)) {
      this.currentTetromino = moved;
      return true;
    }
    return false;
  }

  public moveRight(): boolean {
    if (this.state !== GameState.PLAYING || !this.currentTetromino) return false;

    const moved = TetrominoController.moveRight(this.currentTetromino);
    if (this.board.isValidPosition(moved)) {
      this.currentTetromino = moved;
      return true;
    }
    return false;
  }

  public moveDown(): boolean {
    if (this.state !== GameState.PLAYING || !this.currentTetromino) return false;
    return this.drop();
  }

  public rotate(): boolean {
    if (this.state !== GameState.PLAYING || !this.currentTetromino) return false;

    const rotated = TetrominoController.rotate(this.currentTetromino);
    if (this.board.isValidPosition(rotated)) {
      this.currentTetromino = rotated;
      return true;
    }
    return false;
  }

  public hardDrop(): boolean {
    if (this.state !== GameState.PLAYING || !this.currentTetromino) return false;

    let dropDistance = 0;
    while (true) {
      const dropped = TetrominoController.drop(this.currentTetromino, dropDistance + 1);
      if (this.board.isValidPosition(dropped)) {
        dropDistance++;
      } else {
        break;
      }
    }

    if (dropDistance > 0) {
      this.currentTetromino = TetrominoController.drop(this.currentTetromino, dropDistance);
      this.score += dropDistance * 2; // Bonus points for hard drop
    }

    this.lockCurrentTetromino();
    return true;
  }

  private drop(): boolean {
    if (!this.currentTetromino) return false;

    const moved = TetrominoController.moveDown(this.currentTetromino);
    if (this.board.isValidPosition(moved)) {
      this.currentTetromino = moved;
      return true;
    } else {
      this.lockCurrentTetromino();
      return false;
    }
  }

  private lockCurrentTetromino(): void {
    if (!this.currentTetromino) return;

    this.board.lockTetromino(this.currentTetromino);
    const linesCleared = this.board.clearLines();

    if (linesCleared > 0) {
      this.handleLinesCleared(linesCleared);
    }

    this.spawnTetromino();
  }

  private handleLinesCleared(count: number): void {
    this.lines += count;

    // Scoring based on lines cleared at once (traditional Tetris scoring)
    const basePoints = [0, 100, 300, 500, 800];
    this.score += basePoints[count] * this.level;

    // Level up every N lines
    const newLevel = Math.floor(this.lines / this.config.linesPerLevel) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      this.updateSpeed();
    }
  }

  private updateSpeed(): void {
    this.dropInterval = Math.max(
      100,
      this.config.initialSpeed - (this.level - 1) * this.config.speedIncrement
    );
  }

  private spawnTetromino(): void {
    if (!this.nextTetromino) {
      this.nextTetromino = TetrominoFactory.createRandom(0, 0);
    }

    const startX = Math.floor(this.config.boardWidth / 2) - 2;
    const startY = -2;

    this.currentTetromino = {
      ...this.nextTetromino,
      position: { x: startX, y: startY }
    };

    this.nextTetromino = TetrominoFactory.createRandom(0, 0);

    // Check if game over (can't spawn new piece)
    if (!this.board.isValidPosition(this.currentTetromino)) {
      this.gameOver();
    }
  }

  private gameOver(): void {
    this.state = GameState.GAME_OVER;
    this.stopGameLoop();
  }

  private startGameLoop(): void {
    this.lastDropTime = Date.now();

    const loop = () => {
      if (this.state !== GameState.PLAYING) return;

      const now = Date.now();
      const delta = now - this.lastDropTime;

      if (delta >= this.dropInterval) {
        this.drop();
        this.lastDropTime = now;
      }

      this.dropTimer = requestAnimationFrame(loop);
    };

    loop();
  }

  private stopGameLoop(): void {
    if (this.dropTimer !== null) {
      cancelAnimationFrame(this.dropTimer);
      this.dropTimer = null;
    }
  }

  private reset(): void {
    this.board.reset();
    this.currentTetromino = null;
    this.nextTetromino = null;
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.dropInterval = this.config.initialSpeed;
  }

  // Getters for rendering
  public getBoard(): GameBoard {
    return this.board;
  }

  public getCurrentTetromino(): Tetromino | null {
    return this.currentTetromino;
  }

  public getNextTetromino(): Tetromino | null {
    return this.nextTetromino;
  }

  public getState(): GameState {
    return this.state;
  }

  public getScore(): number {
    return this.score;
  }

  public getLevel(): number {
    return this.level;
  }

  public getLines(): number {
    return this.lines;
  }

  public getConfig(): GameConfig {
    return this.config;
  }
}
