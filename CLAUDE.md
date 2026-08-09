# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, client-side word-ladder puzzle game (no build step, no dependencies, no package manager). Change one letter at a time to turn a start word into a target word; every intermediate word must be a real word in the built-in dictionary.

## Running locally

```powershell
./serve.ps1
```

Serves the directory at `http://localhost:8091` via a minimal PowerShell `HttpListener` server (`serve.ps1`). There is no build, lint, or test command — it's plain HTML/CSS/JS loaded directly by the browser.

## Architecture

- `index.html` — page structure/DOM elements that `game.js` looks up by id (`ladder`, `word-input`, `guess-form`, `hint-btn`, etc.). Script load order matters: `words.js` before `game.js`, since `game.js` reads the globals it defines.
- `words.js` — defines `DICTIONARY` (valid words, grouped by length) and `PUZZLES` (curated start/end/par triples). Puzzles are hand-verified to have a solution path through words that exist in `DICTIONARY`; if you add a puzzle, its intermediate chain must exist in the same-length dictionary bucket.
- `game.js` — all game logic, structured as a single `App` object (init/state/render pattern, no framework):
  - Puzzle selection: `todayIndex()` derives the daily puzzle deterministically from the date (days since 2026-01-01, modulo puzzle count), so the daily puzzle is the same for all players on a given day without a backend.
  - Word graph: `buildGraph`/`getGraph` build an adjacency graph per word length (edge = words differing by exactly one letter), cached in `graphCache`. `bfsPath` runs BFS over this graph to compute hints (and could be used to validate puzzle solvability).
  - State lives entirely in `App` (current chain, mode, hints used) and in `localStorage` under `wordladder_stats_v1` (streak, win count, best steps per puzzle) via `loadStats`/`saveStats` — there is no server-side persistence.
  - `render()` re-draws the full ladder/stats/win-banner from current state on every change; there's no partial-update diffing.

## Conventions

- Vanilla JS, no modules/bundler — files communicate via global `const`/objects (`DICTIONARY`, `PUZZLES`, `App`), loaded as plain `<script>` tags in `index.html`.
- Theming is CSS custom properties in `style.css`, switched via `@media (prefers-color-scheme: dark)` — no theme JS.
- Words are always lowercased internally; display uppercases via CSS/JS at render time.
