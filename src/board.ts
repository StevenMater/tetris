import { Board, Cell, Tetromino } from './types.js';

export class GameBoard {
  private board: Board;
  private width: number;
  private height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.board = this.createEmptyBoard();
  }

  private createEmptyBoard(): Board {
    return Array.from({ length: this.height }, () =>
      Array.from({ length: this.width }, () => null)
    );
  }

  public getBoard(): Board {
    return this.board;
  }

  public getWidth(): number {
    return this.width;
  }

  public getHeight(): number {
    return this.height;
  }

  public isValidPosition(tetromino: Tetromino): boolean {
    const { shape, position } = tetromino;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const boardX = position.x + col;
          const boardY = position.y + row;

          // Check boundaries
          if (boardX < 0 || boardX >= this.width || boardY >= this.height) {
            return false;
          }

          // Check if position is below top (y >= 0) and occupied
          if (boardY >= 0 && this.board[boardY][boardX] !== null) {
            return false;
          }
        }
      }
    }

    return true;
  }

  public lockTetromino(tetromino: Tetromino): void {
    const { shape, position, type } = tetromino;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const boardY = position.y + row;
          const boardX = position.x + col;

          if (boardY >= 0 && boardY < this.height && boardX >= 0 && boardX < this.width) {
            this.board[boardY][boardX] = type;
          }
        }
      }
    }
  }

  public clearLines(): number {
    let linesCleared = 0;

    for (let row = this.height - 1; row >= 0; row--) {
      if (this.isLineFull(row)) {
        this.removeLine(row);
        linesCleared++;
        row++; // Check the same row again since lines shifted down
      }
    }

    return linesCleared;
  }

  private isLineFull(row: number): boolean {
    return this.board[row].every(cell => cell !== null);
  }

  private removeLine(row: number): void {
    // Remove the line
    this.board.splice(row, 1);
    // Add new empty line at top
    this.board.unshift(Array.from({ length: this.width }, () => null));
  }

  public reset(): void {
    this.board = this.createEmptyBoard();
  }

  public getCell(x: number, y: number): Cell {
    if (y < 0 || y >= this.height || x < 0 || x >= this.width) {
      return null;
    }
    return this.board[y][x];
  }
}
