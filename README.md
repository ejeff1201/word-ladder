# Word Ladder

A small browser word-ladder puzzle game. Change one letter at a time to turn the
start word into the target word — every step in between must be a real word.

## Features

- **Daily Puzzle** — a new puzzle each day, picked deterministically by date
- **Practice mode** — jump to a random puzzle at any time
- **Hints** — get the next word on the shortest solution path (found via BFS)
- **Streak & win tracking** — stats are saved locally in the browser
- **Share** — copy your result as a shareable emoji summary

## Running locally

This is a static site with no build step or dependencies. Any static file
server works; a PowerShell one is included:

```powershell
./serve.ps1
```

Then open http://localhost:8091 in your browser.

## Files

- `index.html` — page structure
- `style.css` — styling, with light/dark theme support
- `words.js` — dictionary and curated puzzle list
- `game.js` — game logic (guessing, hints, stats, rendering)
- `serve.ps1` — minimal local static file server
