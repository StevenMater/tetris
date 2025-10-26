# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A fully functional Tetris game built with TypeScript and HTML5 Canvas. The game features classic gameplay with modern graphics, ghost piece preview, scoring system, level progression, and keyboard controls.

## Development Commands

### Build and Development
```bash
npm run build     # Compile TypeScript to JavaScript (outputs to dist/)
npm run watch     # Watch mode: auto-recompile on file changes
npm run serve     # Start HTTP server on port 8080
```

### Typical Development Workflow
1. Run `npm run watch` in one terminal for auto-compilation
2. Run `npm run serve` in another terminal for local server
3. Open http://localhost:8080 in browser
4. Edit TypeScript files in `src/` - changes will auto-compile

### Module Resolution
The compiled JavaScript files are ES2020 modules. When serving, ensure the HTTP server properly handles module requests. The browser imports modules with `.js` extensions, but the source uses `.ts` imports without extensions (TypeScript handles this during compilation).

## Architecture

### Core Design Principles

1. **Separation of Concerns**: Each module has a single, well-defined responsibility
2. **Immutable Operations**: Tetromino movements/rotations create new objects rather than mutating
3. **Dual Loop Architecture**: Game logic loop (timed) runs separately from render loop (RAF)
4. **Factory Pattern**: TetrominoFactory centralizes piece creation
5. **Controller Pattern**: TetrominoController provides stateless transformation functions

### Module Structure

```
src/
├── types.ts          # Type definitions, constants, enums
├── board.ts          # GameBoard class - grid management, collision, line clearing
├── tetromino.ts      # TetrominoFactory + TetrominoController - piece creation/control
├── game.ts           # TetrisGame class - main game state and logic
├── renderer.ts       # GameRenderer class - Canvas rendering (board, pieces, ghost)
├── input.ts          # InputController class - keyboard handling with key repeat
└── index.ts          # TetrisApp class - application entry point, coordination
```

### Key Classes and Responsibilities

**TetrisGame** (`game.ts`)
- Main game state machine (READY, PLAYING, PAUSED, GAME_OVER)
- Game loop management using requestAnimationFrame
- Scoring, level progression, speed increases
- Coordinates between board, pieces, and spawning
- Public API for controls: start(), pause(), resume(), moveLeft(), moveRight(), moveDown(), rotate(), hardDrop()

**GameBoard** (`board.ts`)
- Manages 2D grid of cells (Board type is Cell[][])
- Collision detection via isValidPosition()
- Locking pieces onto board
- Line clearing logic
- Boundary checking

**TetrominoFactory** (`tetromino.ts`)
- Creates tetromino pieces with proper shapes, colors, and starting positions
- createRandom() for random piece generation

**TetrominoController** (`tetromino.ts`)
- Stateless transformation functions
- Movement: moveLeft(), moveRight(), moveDown(), drop()
- Rotation: rotate() - uses 90-degree clockwise matrix rotation
- All methods return new Tetromino objects (immutable)

**GameRenderer** (`renderer.ts`)
- Canvas-based rendering with two canvases (main game + next piece preview)
- Renders board state, current piece, ghost piece (landing preview), and grid
- Ghost piece calculated by testing positions until collision
- Game over overlay with restart instructions

**InputController** (`input.ts`)
- Keyboard event handling with custom key repeat logic
- Repeat delay (150ms) before repeating starts, then repeat rate (50ms)
- Maps keys to game actions: arrows for movement/rotation, Space for hard drop, P for pause
- Prevents default browser behavior for game keys

**TetrisApp** (`index.ts`)
- Application initialization and coordination
- Connects game, renderer, and input controller
- Updates UI elements (score, level, lines)
- Manages render loop

### Data Flow

1. **User Input** → InputController → TetrisGame methods
2. **Game Logic** → TetrisGame.drop() called by game loop → Board collision checks → Lock piece → Clear lines → Update score → Spawn new piece
3. **Rendering** → RAF loop → GameRenderer.render() → Read game state → Draw to canvas

### Game Mechanics

**Scoring Formula**:
- 1 line: 100 × level
- 2 lines: 300 × level
- 3 lines: 500 × level
- 4 lines: 800 × level
- Hard drop: +2 points per cell dropped

**Level Progression**:
- Level increases every 10 lines cleared
- Speed increases by 50ms per level (minimum 100ms)
- Initial speed: 1000ms per drop

### Configuration

Game parameters are centralized in `types.ts` as DEFAULT_CONFIG:
- boardWidth: 10
- boardHeight: 20
- cellSize: 30 pixels
- initialSpeed: 1000ms
- speedIncrement: 50ms
- linesPerLevel: 10

## Key Implementation Details

### Tetromino Shapes
All pieces defined as 4×4 matrices in TETROMINO_SHAPES (types.ts). This uniform size simplifies rotation logic.

### Rotation Algorithm
Standard 90-degree clockwise matrix rotation: `rotated[col][size-1-row] = matrix[row][col]`

### Collision Detection
GameBoard.isValidPosition() checks:
1. Piece cells are within horizontal boundaries (0 to width-1)
2. Piece cells are above bottom boundary (y < height)
3. For cells below top edge (y ≥ 0), board cell must be empty

### Ghost Piece
Calculated on each render by repeatedly testing downward positions until collision detected.

### Game Loop Timing
Uses delta time calculation to maintain consistent drop speed across different frame rates:
```typescript
const delta = now - lastDropTime;
if (delta >= dropInterval) { drop(); }
```

## Common Development Tasks

### Modifying Game Configuration
Edit DEFAULT_CONFIG in `src/types.ts` and rebuild.

### Adding New Features
- New tetromino types: Add to TETROMINO_SHAPES and TETROMINO_COLORS in types.ts
- New controls: Update InputController.executeAction() in input.ts
- New game mechanics: Extend TetrisGame class in game.ts
- Visual changes: Modify GameRenderer methods in renderer.ts

### Debugging
Use browser DevTools console. The game logs controls instructions on startup via console.log in index.ts.

## Browser Requirements

- ES2020 support
- HTML5 Canvas
- RequestAnimationFrame
- Tested on: Chrome/Edge, Firefox, Safari (latest versions)
