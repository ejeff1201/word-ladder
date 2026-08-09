// Word Ladder — game logic

const STORAGE_KEY = "wordladder_stats_v1";

function todayIndex() {
  const start = new Date(2026, 0, 1);
  const now = new Date();
  const days = Math.floor((now - start) / 86400000);
  return ((days % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
}

function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { streak: 0, lastWinDate: null, played: 0, wins: 0, bestSteps: {} };
}

function saveStats(stats) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

function diffPositions(a, b) {
  if (a.length !== b.length) return -1;
  let diffs = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diffs.push(i);
  }
  return diffs;
}

function buildGraph(len) {
  const words = DICTIONARY[len];
  const graph = new Map();
  for (const w of words) graph.set(w, []);
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const d = diffPositions(words[i], words[j]);
      if (Array.isArray(d) && d.length === 1) {
        graph.get(words[i]).push(words[j]);
        graph.get(words[j]).push(words[i]);
      }
    }
  }
  return graph;
}

const graphCache = {};
function getGraph(len) {
  if (!graphCache[len]) graphCache[len] = buildGraph(len);
  return graphCache[len];
}

function bfsPath(from, to, len) {
  const graph = getGraph(len);
  if (!graph.has(from) || !graph.has(to)) return null;
  const queue = [from];
  const prev = new Map([[from, null]]);
  while (queue.length) {
    const cur = queue.shift();
    if (cur === to) break;
    for (const next of graph.get(cur) || []) {
      if (!prev.has(next)) {
        prev.set(next, cur);
        queue.push(next);
      }
    }
  }
  if (!prev.has(to)) return null;
  const path = [];
  let cur = to;
  while (cur !== null) {
    path.unshift(cur);
    cur = prev.get(cur);
  }
  return path;
}

const App = {
  mode: "daily",
  puzzleIndex: 0,
  puzzle: null,
  chain: [],
  hintsUsed: 0,
  won: false,

  init() {
    this.stats = loadStats();
    this.startPuzzle("daily", todayIndex());
    this.bindEvents();
    this.render();
  },

  startPuzzle(mode, index) {
    this.mode = mode;
    this.puzzleIndex = index;
    this.puzzle = PUZZLES[index];
    this.chain = [this.puzzle.start];
    this.hintsUsed = 0;
    this.won = false;
    this.stats.played++;
    saveStats(this.stats);
    this.clearMessage();
  },

  bindEvents() {
    const input = document.getElementById("word-input");
    const form = document.getElementById("guess-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.submitGuess(input.value);
      input.value = "";
      input.focus();
    });
    document.getElementById("undo-btn").addEventListener("click", () => this.undo());
    document.getElementById("hint-btn").addEventListener("click", () => this.hint());
    document.getElementById("restart-btn").addEventListener("click", () => {
      this.startPuzzle(this.mode, this.puzzleIndex);
      this.render();
    });
    document.getElementById("practice-btn").addEventListener("click", () => {
      let next;
      do { next = Math.floor(Math.random() * PUZZLES.length); }
      while (next === this.puzzleIndex && PUZZLES.length > 1);
      this.startPuzzle("practice", next);
      this.render();
    });
    document.getElementById("share-btn").addEventListener("click", () => this.share());
  },

  currentWord() {
    return this.chain[this.chain.length - 1];
  },

  submitGuess(raw) {
    const word = raw.trim().toLowerCase();
    if (!word) return;
    const len = this.puzzle.start.length;

    if (word.length !== len) {
      return this.showMessage(`Word must be ${len} letters.`, "error");
    }
    if (this.chain.includes(word)) {
      return this.showMessage("Already used that word.", "error");
    }
    const d = diffPositions(this.currentWord(), word);
    if (!Array.isArray(d) || d.length !== 1) {
      return this.showMessage("Change exactly one letter from the last word.", "error");
    }
    if (!DICTIONARY[len].includes(word)) {
      return this.showMessage(`"${word}" isn't in the word list.`, "error");
    }

    this.chain.push(word);
    this.clearMessage();

    if (word === this.puzzle.end) {
      this.won = true;
      this.registerWin();
    }
    this.render();
  },

  undo() {
    if (this.chain.length > 1) {
      this.chain.pop();
      this.won = false;
      this.clearMessage();
      this.render();
    }
  },

  hint() {
    if (this.won) return;
    const path = bfsPath(this.currentWord(), this.puzzle.end, this.puzzle.start.length);
    if (!path || path.length < 2) {
      return this.showMessage("No hint available from here — try Undo.", "error");
    }
    const next = path[1];
    this.chain.push(next);
    this.hintsUsed++;
    this.clearMessage();
    if (next === this.puzzle.end) {
      this.won = true;
      this.registerWin();
    }
    this.render();
  },

  registerWin() {
    const today = new Date().toDateString();
    if (this.mode === "daily") {
      if (this.stats.lastWinDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        this.stats.streak = this.stats.lastWinDate === yesterday ? this.stats.streak + 1 : 1;
        this.stats.lastWinDate = today;
      }
      const key = String(this.puzzleIndex);
      const steps = this.chain.length - 1;
      if (!this.stats.bestSteps[key] || steps < this.stats.bestSteps[key]) {
        this.stats.bestSteps[key] = steps;
      }
      this.stats.wins++;
    }
    saveStats(this.stats);
  },

  showMessage(text, kind) {
    const el = document.getElementById("message");
    el.textContent = text;
    el.className = "message " + kind;
  },
  clearMessage() {
    const el = document.getElementById("message");
    el.textContent = "";
    el.className = "message";
  },

  share() {
    const steps = this.chain.length - 1;
    const par = this.puzzle.par;
    const rungs = this.chain.map((_, i) => i === 0 ? "🟩" : (i === this.chain.length - 1 ? "🏁" : "🪜")).join("");
    const label = this.mode === "daily" ? `Word Ladder #${this.puzzleIndex + 1}` : "Word Ladder (practice)";
    const text = `${label}\n${this.puzzle.start.toUpperCase()} → ${this.puzzle.end.toUpperCase()}\n${rungs}\n${steps} steps (par ${par})${this.hintsUsed ? `, ${this.hintsUsed} hint${this.hintsUsed>1?"s":""}` : ""}`;
    navigator.clipboard?.writeText(text).then(() => {
      this.showMessage("Result copied to clipboard!", "success");
    }).catch(() => {
      this.showMessage(text, "success");
    });
  },

  render() {
    document.getElementById("target-word").textContent = this.puzzle.end.toUpperCase();
    document.getElementById("mode-label").textContent = this.mode === "daily"
      ? `Daily Puzzle #${this.puzzleIndex + 1}`
      : "Practice";

    const ladder = document.getElementById("ladder");
    ladder.innerHTML = "";
    this.chain.forEach((word, idx) => {
      const prev = idx > 0 ? this.chain[idx - 1] : null;
      const diff = prev ? diffPositions(prev, word) : [];
      const row = document.createElement("div");
      row.className = "rung";
      if (idx === 0) row.classList.add("start");
      if (this.won && idx === this.chain.length - 1) row.classList.add("end-win");

      for (let i = 0; i < word.length; i++) {
        const tile = document.createElement("span");
        tile.className = "tile" + (diff.includes(i) ? " changed" : "");
        tile.textContent = word[i].toUpperCase();
        row.appendChild(tile);
      }
      ladder.appendChild(row);
    });

    const target = document.createElement("div");
    target.className = "rung target-rung" + (this.won ? " reached" : "");
    for (const ch of this.puzzle.end) {
      const tile = document.createElement("span");
      tile.className = "tile ghost";
      tile.textContent = ch.toUpperCase();
      target.appendChild(tile);
    }
    if (!this.won) ladder.appendChild(target);

    document.getElementById("undo-btn").disabled = this.chain.length <= 1 || this.won;
    document.getElementById("hint-btn").disabled = this.won;
    document.getElementById("word-input").disabled = this.won;
    document.getElementById("word-input").maxLength = this.puzzle.start.length;
    document.getElementById("word-input").placeholder = `${this.puzzle.start.length}-letter word...`;

    const winBanner = document.getElementById("win-banner");
    if (this.won) {
      const steps = this.chain.length - 1;
      const par = this.puzzle.par;
      const verdict = steps <= par ? "Par or better!" : `+${steps - par} over par`;
      document.getElementById("win-stats").textContent =
        `${steps} steps (par ${par}) — ${verdict}${this.hintsUsed ? ` · ${this.hintsUsed} hint${this.hintsUsed>1?"s":""} used` : ""}`;
      winBanner.classList.remove("hidden");
    } else {
      winBanner.classList.add("hidden");
    }

    document.getElementById("streak-val").textContent = this.stats.streak;
    document.getElementById("wins-val").textContent = this.stats.wins;
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());
