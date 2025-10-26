import { TetrisGame } from './game.js';
import { GameState, TETROMINO_COLORS } from './types.js';

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private game: TetrisGame;
  private cellSize: number;
  private boardOffsetX: number = 20;
  private boardOffsetY: number = 20;

  // Preview canvas for next piece
  private previewCanvas: HTMLCanvasElement;
  private previewCtx: CanvasRenderingContext2D;

  constructor(
    canvas: HTMLCanvasElement,
    previewCanvas: HTMLCanvasElement,
    game: TetrisGame
  ) {
    this.canvas = canvas;
    this.previewCanvas = previewCanvas;
    this.game = game;
    this.cellSize = game.getConfig().cellSize;

    const ctx = canvas.getContext('2d');
    const previewCtx = previewCanvas.getContext('2d');

    if (!ctx || !previewCtx) {
      throw new Error('Could not get canvas context');
    }

    this.ctx = ctx;
    this.previewCtx = previewCtx;

    this.setupCanvas();
  }

  private setupCanvas(): void {
    const board = this.game.getBoard();
    const width = board.getWidth() * this.cellSize + this.boardOffsetX * 2;
    const height = board.getHeight() * this.cellSize + this.boardOffsetY * 2;

    this.canvas.width = width;
    this.canvas.height = height;

    this.previewCanvas.width = 6 * this.cellSize;
    this.previewCanvas.height = 6 * this.cellSize;
  }

  public render(): void {
    this.clearCanvas();
    this.drawBoard();
    this.drawCurrentTetromino();
    this.drawGhost();
    this.drawGrid();
    this.drawNextTetromino();
    this.drawGameOverOverlay();
  }

  private clearCanvas(): void {
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.previewCtx.fillStyle = '#000';
    this.previewCtx.fillRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
  }

  private drawBoard(): void {
    const board = this.game.getBoard();

    for (let row = 0; row < board.getHeight(); row++) {
      for (let col = 0; col < board.getWidth(); col++) {
        const cell = board.getCell(col, row);
        if (cell !== null) {
          this.drawCell(col, row, TETROMINO_COLORS[cell], 1);
        }
      }
    }
  }

  private drawCurrentTetromino(): void {
    const tetromino = this.game.getCurrentTetromino();
    if (!tetromino) return;

    const { shape, position, color } = tetromino;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const x = position.x + col;
          const y = position.y + row;
          if (y >= 0) {
            // Only draw if visible
            this.drawCell(x, y, color, 1);
          }
        }
      }
    }
  }

  private drawGhost(): void {
    const tetromino = this.game.getCurrentTetromino();
    if (!tetromino || this.game.getState() !== GameState.PLAYING) return;

    // Find ghost position (where piece would land)
    let ghostY = tetromino.position.y;
    const board = this.game.getBoard();

    while (true) {
      const testTetromino = {
        ...tetromino,
        position: { ...tetromino.position, y: ghostY + 1 }
      };

      if (board.isValidPosition(testTetromino)) {
        ghostY++;
      } else {
        break;
      }
    }

    // Draw ghost piece
    const { shape, position, color } = tetromino;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const x = position.x + col;
          const y = ghostY + row;
          if (y >= 0) {
            this.drawCell(x, y, color, 0.2);
          }
        }
      }
    }
  }

  private drawGrid(): void {
    const board = this.game.getBoard();
    this.ctx.strokeStyle = '#222';
    this.ctx.lineWidth = 1;

    for (let row = 0; row <= board.getHeight(); row++) {
      const y = this.boardOffsetY + row * this.cellSize;
      this.ctx.beginPath();
      this.ctx.moveTo(this.boardOffsetX, y);
      this.ctx.lineTo(this.boardOffsetX + board.getWidth() * this.cellSize, y);
      this.ctx.stroke();
    }

    for (let col = 0; col <= board.getWidth(); col++) {
      const x = this.boardOffsetX + col * this.cellSize;
      this.ctx.beginPath();
      this.ctx.moveTo(x, this.boardOffsetY);
      this.ctx.lineTo(x, this.boardOffsetY + board.getHeight() * this.cellSize);
      this.ctx.stroke();
    }
  }

  private drawCell(x: number, y: number, color: string, alpha: number = 1): void {
    const pixelX = this.boardOffsetX + x * this.cellSize;
    const pixelY = this.boardOffsetY + y * this.cellSize;

    this.ctx.fillStyle = color;
    this.ctx.globalAlpha = alpha;
    this.ctx.fillRect(pixelX + 1, pixelY + 1, this.cellSize - 2, this.cellSize - 2);
    this.ctx.globalAlpha = 1;

    // Draw border for solid pieces
    if (alpha === 1) {
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(pixelX + 2, pixelY + 2, this.cellSize - 4, this.cellSize - 4);
    }
  }

  private drawNextTetromino(): void {
    const nextTetromino = this.game.getNextTetromino();
    if (!nextTetromino) return;

    const { shape, color } = nextTetromino;
    const offsetX = this.cellSize;
    const offsetY = this.cellSize;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const pixelX = offsetX + col * this.cellSize;
          const pixelY = offsetY + row * this.cellSize;

          this.previewCtx.fillStyle = color;
          this.previewCtx.fillRect(
            pixelX + 1,
            pixelY + 1,
            this.cellSize - 2,
            this.cellSize - 2
          );

          this.previewCtx.strokeStyle = '#fff';
          this.previewCtx.lineWidth = 2;
          this.previewCtx.strokeRect(
            pixelX + 2,
            pixelY + 2,
            this.cellSize - 4,
            this.cellSize - 4
          );
        }
      }
    }
  }

  private drawGameOverOverlay(): void {
    if (this.game.getState() !== GameState.GAME_OVER) return;

    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 32px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(
      'GAME OVER',
      this.canvas.width / 2,
      this.canvas.height / 2 - 20
    );

    this.ctx.font = '18px Arial';
    this.ctx.fillText(
      'Press SPACE to restart',
      this.canvas.width / 2,
      this.canvas.height / 2 + 20
    );
  }
}
