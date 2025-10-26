import { Tetromino, TetrominoType, TETROMINO_SHAPES, TETROMINO_COLORS, Position } from './types.js';

export class TetrominoFactory {
  private static readonly TYPES: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  public static createRandom(startX: number, startY: number): Tetromino {
    const type = this.TYPES[Math.floor(Math.random() * this.TYPES.length)];
    return this.create(type, startX, startY);
  }

  public static create(type: TetrominoType, startX: number, startY: number): Tetromino {
    return {
      type,
      shape: this.copyShape(TETROMINO_SHAPES[type]),
      position: { x: startX, y: startY },
      color: TETROMINO_COLORS[type]
    };
  }

  private static copyShape(shape: number[][]): number[][] {
    return shape.map(row => [...row]);
  }
}

export class TetrominoController {
  public static rotate(tetromino: Tetromino): Tetromino {
    const rotated = this.rotateMatrix(tetromino.shape);

    return {
      ...tetromino,
      shape: rotated
    };
  }

  private static rotateMatrix(matrix: number[][]): number[][] {
    const size = matrix.length;
    const rotated: number[][] = Array.from({ length: size }, () => Array(size).fill(0));

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        rotated[col][size - 1 - row] = matrix[row][col];
      }
    }

    return rotated;
  }

  public static moveLeft(tetromino: Tetromino): Tetromino {
    return {
      ...tetromino,
      position: { ...tetromino.position, x: tetromino.position.x - 1 }
    };
  }

  public static moveRight(tetromino: Tetromino): Tetromino {
    return {
      ...tetromino,
      position: { ...tetromino.position, x: tetromino.position.x + 1 }
    };
  }

  public static moveDown(tetromino: Tetromino): Tetromino {
    return {
      ...tetromino,
      position: { ...tetromino.position, y: tetromino.position.y + 1 }
    };
  }

  public static drop(tetromino: Tetromino, dropDistance: number): Tetromino {
    return {
      ...tetromino,
      position: { ...tetromino.position, y: tetromino.position.y + dropDistance }
    };
  }
}
