# TypeScript Tetris

A fully functional Tetris game built with TypeScript, featuring classic gameplay, modern graphics, and smooth controls.

## Features

- **Classic Tetris gameplay** with all 7 tetromino pieces
- **Ghost piece** showing where your piece will land
- **Score tracking** with level progression
- **Next piece preview**
- **Smooth controls** with key repeat
- **Hard drop** for instant placement
- **Pause functionality**
- **Game over detection**
- **Responsive design** that works on different screen sizes

## Game Mechanics

- **Scoring**:
  - 1 line = 100 × level
  - 2 lines = 300 × level
  - 3 lines = 500 × level
  - 4 lines (Tetris) = 800 × level
  - Hard drop bonus: 2 points per cell dropped

- **Leveling**: Every 10 lines cleared increases the level
- **Speed**: Increases with each level for added challenge

## Controls

| Key | Action |
|-----|--------|
| ←/→ | Move left/right |
| ↓ | Soft drop (move down faster) |
| ↑ | Rotate piece clockwise |
| Space | Hard drop (instant placement) |
| P | Pause/Resume game |

## Setup and Installation

### Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation Steps

1. **Navigate to the tetris directory**:
   ```bash
   cd tetris
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Compile TypeScript**:
   ```bash
   npm run build
   ```

4. **Serve the game** (using any static file server):
   ```bash
   npm run serve
   ```

   Or use any other HTTP server:
   ```bash
   # Python 3
   python -m http.server 8080

   # Python 2
   python -m SimpleHTTPServer 8080

   # Node.js http-server (install globally: npm install -g http-server)
   http-server -p 8080
   ```

5. **Open in browser**:
   Navigate to `http://localhost:8080` in your web browser

### Development Mode

For active development with automatic recompilation:

```bash
npm run watch
```

This will watch for changes to TypeScript files and automatically recompile them.

## Project Structure

```
tetris/
├── src/
│   ├── types.ts          # Type definitions and constants
│   ├── board.ts          # Game board logic
│   ├── tetromino.ts      # Tetromino pieces and controls
│   ├── game.ts           # Main game logic and state
│   ├── renderer.ts       # Canvas rendering
│   ├── input.ts          # Keyboard input handling
│   └── index.ts          # Application entry point
├── dist/                 # Compiled JavaScript (generated)
├── index.html            # HTML page
├── style.css             # Styling
├── package.json          # Project configuration
├── tsconfig.json         # TypeScript configuration
└── README.md            # This file
```

## Technical Implementation

### Architecture

The game is built with a clean separation of concerns:

- **Game Logic** (`game.ts`): Manages game state, scoring, and the game loop
- **Board Management** (`board.ts`): Handles the game grid, collision detection, and line clearing
- **Tetromino Control** (`tetromino.ts`): Factory and controller for tetromino pieces
- **Rendering** (`renderer.ts`): Canvas-based drawing with ghost piece
- **Input** (`input.ts`): Keyboard handling with key repeat
- **Types** (`types.ts`): Shared type definitions and constants

### Key Design Decisions

1. **Immutable Tetromino Operations**: Movement and rotation return new tetromino objects rather than mutating existing ones
2. **Request Animation Frame**: Uses RAF for smooth rendering independent of game logic
3. **Separate Game Loop**: Game logic runs on a timer separate from rendering for consistent speed
4. **Ghost Piece**: Visual aid showing landing position
5. **Key Repeat**: Smooth horizontal movement when holding arrow keys

## Customization

You can customize game parameters in `src/types.ts`:

```typescript
export const DEFAULT_CONFIG: GameConfig = {
  boardWidth: 10,        // Board width in cells
  boardHeight: 20,       // Board height in cells
  cellSize: 30,          // Size of each cell in pixels
  initialSpeed: 1000,    // Starting drop speed (ms)
  speedIncrement: 50,    // Speed increase per level
  linesPerLevel: 10      // Lines needed to level up
};
```

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

Requires ES2020 support and HTML5 Canvas.

## Future Enhancements

Potential features for future versions:

- Sound effects and music
- High score persistence (localStorage)
- Touch controls for mobile
- Multiple difficulty modes
- Hold piece functionality
- Combo multipliers
- Visual effects and animations
- Customizable controls
- Color themes

## License

MIT License - Feel free to use and modify as you wish!

## Credits

Built with TypeScript for a classic gaming experience.
