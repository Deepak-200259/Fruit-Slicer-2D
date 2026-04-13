# Fruit Slicer 2D

## Technologies Used
- HTML5
- CSS3
- JavaScript (ES Modules)
- Canvas API
- LocalStorage (high score)

## Game Info
Fruit Slicer 2D is a browser-based arcade slicing game.

- You have 90 seconds to score as many points as possible.
- Slice fruits to gain points.
- Hitting bombs reduces points.
- Difficulty increases over time (faster spawns and more bombs).
- Best score is saved in your browser.

## How to Play
- On desktop: click and drag on the screen to slice.
- On mobile/tablet: swipe on the screen to slice.
- Slice fruits for `+10` points.
- Hitting a bomb gives `-20` points.
- When time is over, tap/click `Restart` to play again.

## How to Run the Project

### Option 1: Open directly
1. Open `index.html` in your browser.

### Option 2: Use a local server (recommended)
Use any simple static server from the project folder:

```bash
# Python 3
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Project Structure
- `index.html` - Game layout and UI
- `style.css` - Visual styles
- `config.js` - Game assets and constants
- `script.js` - Main game logic
- `gameAssets.json` - Asset metadata
- `gameTheme.json` - Theme configuration

