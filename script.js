const FALLBACK_WORDS = [
  "about", "above", "actor", "acute", "admit", "adopt", "adult", "after", "again", "agent",
  "agree", "ahead", "alarm", "album", "alert", "alike", "alive", "allow", "alone", "along",
  "alter", "among", "anger", "angle", "angry", "apart", "apple", "apply", "arena", "argue",
  "arise", "array", "aside", "asset", "audio", "audit", "avoid", "award", "aware", "badly",
  "baker", "basic", "beach", "began", "begin", "being", "below", "bench", "birth", "black"
];

const EASY_WORDS = [
  "apple", "house", "water", "music", "happy", "money", "light", "world", "party", "beach",
  "smile", "peace", "heart", "sweet", "green", "plant", "fresh", "cloud", "dream", "ocean"
];

const HARD_WORDS = [
  "queue", "yacht", "gnome", "lymph", "psych", "abyss", "fjord", "glyph", "nymph", "tryst",
  "wrung", "wryly", "coypu", "kudzu", "waltz", "blitz", "quaff", "dwarf", "qualm", "swamp"
];

let words = [];
let target = "";
let mode = "";
let difficulty = "hard";
let row = 0;
let col = 0;
let letters = Array.from({ length: 6 }, () => Array(5).fill(""));
let colors  = Array.from({ length: 6 }, () => Array(5).fill("b"));
let speedrunRound = 0;
let speedrunWords = [];
let hasKeyboard = false;

const gridEl = document.getElementById("grid");
const keyboardEl = document.getElementById("keyboard");
const suggestionsEl = document.getElementById("suggestions");
const modeIndicator = document.getElementById("mode-indicator");
const speedrunInfo = document.getElementById("speedrun-info");

// Detect if physical keyboard is available
function checkForKeyboard() {
  // Check if device likely has a keyboard (desktop/laptop)
  const isDesktop = !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  return isDesktop;
}

hasKeyboard = checkForKeyboard();
if (hasKeyboard) {
  keyboardEl.classList.add('hidden');
}

// Also detect on first keydown
let keyboardDetected = false;
window.addEventListener('keydown', (e) => {
  if (!keyboardDetected && e.key.length === 1) {
    keyboardDetected = true;
    hasKeyboard = true;
    keyboardEl.classList.add('hidden');
  }
}, { once: false });

// Touch event shows on-screen keyboard
window.addEventListener('touchstart', () => {
  keyboardEl.classList.remove('hidden');
});

fetch("words.json")
  .then(r => r.json())
  .then(d => {
    const fiveLetterWords = d.filter(w => w.length === 5);
    words = fiveLetterWords.length > 0 ? fiveLetterWords : FALLBACK_WORDS;
    console.log("Loaded words from words.json");
  })
  .catch(err => {
    console.warn("Failed to load words.json, using fallback words", err);
    words = FALLBACK_WORDS;
  });

function getWordList() {
  if (mode === "solver") return words;
  
  if (difficulty === "easy") {
    const easyWords = words.filter(w => {
      const vowelCount = w.split('').filter(c => 'aeiou'.includes(c)).length;
      const hasCommonPattern = /^[aeiou]/i.test(w) || vowelCount >= 2;
      const noWeirdLetters = !/[qxz]/i.test(w);
      return hasCommonPattern && noWeirdLetters;
    });
    return easyWords.length > 20 ? easyWords : EASY_WORDS;
  } else {
    const hardWords = words.filter(w => {
      const vowelCount = w.split('').filter(c => 'aeiou'.includes(c)).length;
      const hasRareLetters = /[qxzjkv]/i.test(w);
      const lowVowels = vowelCount <= 1;
      const doubleLetters = /(.)\1/.test(w);
      const uncommonStart = /^[bcdfghjklmnpqrstvwxyz]{2}/i.test(w);
      return hasRareLetters || lowVowels || doubleLetters || uncommonStart;
    });
    return hardWords.length > 20 ? hardWords : HARD_WORDS;
  }
}

function show(screenId) {
  document.querySelectorAll(".screen").forEach(s =>
    s.classList.remove("active")
  );
  document.getElementById(screenId).classList.add("active");
}

function updateModeIndicator() {
  const modes = {
    solver: "🧠 Solver Mode",
    practice: "🎮 Practice Mode",
    speedrun: "⚡ Challenge Mode"
  };
  modeIndicator.textContent = modes[mode] || "";
  
  // Show/hide solver suggestions
  document.getElementById("solver-suggestions").style.display = 
    mode === "solver" ? "block" : "none";
}

function startSolver() {
  mode = "solver";
  resetGame();
  updateModeIndicator();
  generateSuggestions();
  show("screen-game");
}

function startPractice() {
  mode = "practice";
  const wordList = getWordList();
  target = wordList[Math.floor(Math.random() * wordList.length)];
  resetGame();
  updateModeIndicator();
  speedrunInfo.style.display = "none";
  show("screen-game");
}

function startSpeedrun() {
  mode = "speedrun";
  speedrunRound = 1;
  speedrunWords = [];
  nextSpeedrunRound();
  show("screen-game");
}

function nextSpeedrunRound() {
  const wordList = getWordList();
  target = wordList[Math.floor(Math.random() * wordList.length)];
  speedrunWords.push(target);
  resetGame();
  updateModeIndicator();
  
  for (let r = 0; r < 3; r++) {
    const similarWord = generateSimilarWord(target, wordList);
    for (let c = 0; c < 5; c++) {
      letters[r][c] = similarWord[c];
    }
    colorRow(r);
  }
  row = 3;
  
  speedrunInfo.style.display = "block";
  speedrunInfo.textContent = `Challenge Round ${speedrunRound} - Solve it!`;
  drawGrid();
}

function generateSimilarWord(target, wordList) {
  const similarWords = wordList.filter(word => {
    if (word === target) return false;
    let sharedLetters = 0;
    for (let i = 0; i < 5; i++) {
      if (word[i] === target[i]) sharedLetters++;
      else if (target.includes(word[i])) sharedLetters += 0.5;
    }
    return sharedLetters >= 2 && sharedLetters <= 3.5;
  });
  
  if (similarWords.length > 0) {
    return similarWords[Math.floor(Math.random() * similarWords.length)];
  }
  return wordList[Math.floor(Math.random() * wordList.length)];
}

function colorRow(r) {
  const guess = letters[r].join("");
  const targetArr = target.split("");
  const used = Array(5).fill(false);
  
  for (let i = 0; i < 5; i++) {
    if (guess[i] === targetArr[i]) {
      colors[r][i] = "g";
      used[i] = true;
    }
  }
  
  for (let i = 0; i < 5; i++) {
    if (colors[r][i] === "g") continue;
    const idx = targetArr.findIndex((c, j) => c === guess[i] && !used[j]);
    if (idx !== -1) {
      colors[r][i] = "y";
      used[idx] = true;
    } else {
      colors[r][i] = "b";
    }
  }
}

function drawGrid() {
  gridEl.innerHTML = "";
  for (let r = 0; r < 6; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    for (let c = 0; c < 5; c++) {
      const tile = document.createElement("div");
      tile.className = "tile " + colors[r][c];
      
      // Make tiles clickable in solver mode
      if (mode === "solver" && letters[r][c]) {
        tile.classList.add("clickable");
        tile.onclick = () => cycleTileColor(r, c);
      }
      
      tile.textContent = letters[r][c]?.toUpperCase() || "";
      
      // Add flip animation when coloring
      if (r < row && letters[r][c]) {
        setTimeout(() => tile.classList.add("flip"), c * 100);
      }
      
      rowEl.appendChild(tile);
    }
    gridEl.appendChild(rowEl);
  }
}

function cycleTileColor(r, c) {
  if (mode !== "solver") return;
  const colorCycle = ["b", "y", "g"];
  const currentIndex = colorCycle.indexOf(colors[r][c]);
  colors[r][c] = colorCycle[(currentIndex + 1) % 3];
  drawGrid();
  generateSuggestions();
}

function generateSuggestions() {
  if (mode !== "solver") return;
  
  // Simple suggestion algorithm - filter words based on known letters
  let possible = [...words];
  
  for (let r = 0; r < row; r++) {
    const guess = letters[r];
    for (let c = 0; c < 5; c++) {
      if (colors[r][c] === "g") {
        possible = possible.filter(w => w[c] === guess[c]);
      } else if (colors[r][c] === "y") {
        possible = possible.filter(w => w.includes(guess[c]) && w[c] !== guess[c]);
      } else if (colors[r][c] === "b") {
        possible = possible.filter(w => !w.includes(guess[c]));
      }
    }
  }
  
  // Show top 10 suggestions
  suggestionsEl.innerHTML = "";
  const suggestions = possible.slice(0, 10);
  suggestions.forEach(word => {
    const btn = document.createElement("button");
    btn.textContent = word;
    btn.onclick = () => useWord(word);
    suggestionsEl.appendChild(btn);
  });
}

function useWord(word) {
  if (col !== 0 || row >= 6) return;
  for (let i = 0; i < 5; i++) {
    letters[row][i] = word[i];
  }
  col = 5;
  drawGrid();
  closeDrawer();
}

const layout = [
  ["Q","W","E","R","T","Y","U","I","O","P"],
  ["A","S","D","F","G","H","J","K","L"],
  ["ENTER","Z","X","C","V","B","N","M","DEL"]
];

function drawKeyboard() {
  keyboardEl.innerHTML = "";
  layout.forEach(row => {
    const rowEl = document.createElement("div");
    rowEl.className = "key-row";
    row.forEach(k => {
      const key = document.createElement("div");
      key.className = "key" + (k.length > 1 ? " wide" : "");
      key.textContent = k;
      key.onclick = () => pressKey(k);
      rowEl.appendChild(key);
    });
    keyboardEl.appendChild(rowEl);
  });
}

function pressKey(k) {
  if (k === "DEL") {
    if (col > 0) {
      col--;
      letters[row][col] = "";
    }
  }
  else if (k === "ENTER") {
    if (col === 5) {
      if (mode === "practice" || mode === "speedrun") checkWord();
      else if (mode === "solver") {
        colorRow(row);
        generateSuggestions();
      }
      row++;
      col = 0;
      if (row > 6) row = 6;
    }
  }
  else if (/^[A-Z]$/.test(k)) {
    if (col < 5 && row < 6) {
      letters[row][col] = k.toLowerCase();
      col++;
    }
  }
  drawGrid();
}

document.addEventListener("keydown", e => {
  if (!document.getElementById("screen-game").classList.contains("active")) return;
  if (e.key === "Backspace") pressKey("DEL");
  else if (e.key === "Enter") pressKey("ENTER");
  else if (/^[a-z]$/i.test(e.key)) pressKey(e.key.toUpperCase());
});

function checkWord() {
  const guess = letters[row].join("");
  if (guess.length < 5) return;
  
  colorRow(row);
  drawGrid();
  
  if (guess === target) {
    launchConfetti();
    if (mode === "speedrun") {
      speedrunRound++;
      setTimeout(() => {
        if (confirm(`Round ${speedrunRound - 1} Complete! Continue to next round?`)) {
          nextSpeedrunRound();
        } else {
          endGame(true);
        }
      }, 1000);
    } else {
      setTimeout(() => endGame(true), 1000);
    }
  }
  else if (row === 5) {
    setTimeout(() => endGame(false), 500);
  }
}

function endGame(win) {
  let message = "";
  if (mode === "speedrun") {
    if (win) {
      message = `Challenge Complete! ${speedrunRound - 1} rounds solved! 🏆`;
    } else {
      message = `Word was: ${target.toUpperCase()}`;
    }
  } else {
    message = win ? `Solved: ${target.toUpperCase()}` : `Word was: ${target.toUpperCase()}`;
  }
  
  document.getElementById("end-word").textContent = message;
  

  show("screen-end");
}

function resetGame() {
  row = 0;
  col = 0;
  letters = Array.from({ length: 6 }, () => Array(5).fill(""));
  colors  = Array.from({ length: 6 }, () => Array(5).fill("b"));
  drawGrid();
  drawKeyboard();
}

function launchConfetti() {
  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500'];
  const confettiCount = 100;
  
  for (let i = 0; i < confettiCount; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.top = '-10px';
      confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
      confetti.style.animationDelay = Math.random() * 0.5 + 's';
      document.body.appendChild(confetti);
      
      setTimeout(() => confetti.remove(), 4000);
    }, i * 30);
  }
}

function closeDrawer() {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawer-backdrop").classList.remove("active");
}

function openDrawer() {
  document.getElementById("drawer").classList.add("open");
  document.getElementById("drawer-backdrop").classList.add("active");
}

// Event listeners
document.getElementById("btn-start-solver").addEventListener("click", startSolver);
document.getElementById("btn-start-practice").addEventListener("click", startPractice);
document.getElementById("btn-start-speedrun").addEventListener("click", startSpeedrun);

document.getElementById("btn-switch-mode").addEventListener("click", () => {
  show("screen-start");
  closeDrawer();
});

document.querySelectorAll(".difficulty-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".difficulty-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    difficulty = btn.dataset.difficulty;
    
    // Restart game with new difficulty if in practice or challenge mode
    if (mode === "practice") {
      const wordList = getWordList();
      target = wordList[Math.floor(Math.random() * wordList.length)];
      resetGame();
      updateModeIndicator();
    } else if (mode === "speedrun") {
      speedrunRound = 1;
      speedrunWords = [];
      nextSpeedrunRound();
    }
    
    closeDrawer();
  });
});

document.getElementById("btn-refresh-solver").addEventListener("click", generateSuggestions);

document.getElementById("btn-restart").addEventListener("click", () => {
  if (mode === "practice") {
    const wordList = getWordList();
    target = wordList[Math.floor(Math.random() * wordList.length)];
    resetGame();
  } else if (mode === "solver") {
    resetGame();
    generateSuggestions();
  } else if (mode === "speedrun") {
    startSpeedrun();
  }
  show("screen-game");
});

document.getElementById("btn-change-mode").addEventListener("click", () => show("screen-start"));

// Mobile menu toggle
document.getElementById("menu-btn").addEventListener("click", () => {
  openDrawer();
});

document.getElementById("close-drawer").addEventListener("click", () => {
  closeDrawer();
});

document.getElementById("drawer-backdrop").addEventListener("click", () => {
  closeDrawer();
});

resetGame();
show("screen-start");
