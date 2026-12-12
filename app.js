const modal = document.getElementById("gameModal");
const stage = document.getElementById("gameStage");
const title = document.getElementById("gameTitle");

const privacyModal = document.getElementById("privacyModal");
const privacySettingsButton = document.getElementById("privacySettingsButton");
const closePrivacy = document.getElementById("closePrivacy");
const panicKeyButton = document.getElementById("panicKeyButton");
const panicKeyHint = document.getElementById("panicKeyHint");
const autoCover = document.getElementById("autoCover");
const tabDisguise = document.getElementById("tabDisguise");
const confirmLeave = document.getElementById("confirmLeave");
const coverPreset = document.getElementById("coverPreset");
let panicKey = localStorage.getItem("neonPanicKey") || "`";
let capturingPanicKey = false;

function applyTabDisguise(enabled) {
  if (enabled) {
    document.title = "Google";
    let icon = document.querySelector("link[rel='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ctext x='32' y='47' text-anchor='middle' font-family='Arial' font-size='52' font-weight='700' fill='%234285f4'%3EG%3C/text%3E%3C/svg%3E";
  } else {
    document.title = "Lukhas Rules";
  }
}

function coverTab() {
  window.location.replace(coverPreset.value);
}

function updateBeforeUnload() {
  window.onbeforeunload = confirmLeave.checked ? () => "" : null;
  localStorage.setItem("neonConfirmLeave", confirmLeave.checked ? "1" : "0");
}

function updatePanicKeyLabel() {
  const label = panicKey === " " ? "Space" : panicKey;
  panicKeyButton.textContent = label;
  panicKeyHint.textContent = `Press ${label} to cover this tab`;
}

privacySettingsButton.addEventListener("click", () => privacyModal.classList.add("open"));
closePrivacy.addEventListener("click", () => privacyModal.classList.remove("open"));
privacyModal.addEventListener("click", (event) => {
  if (event.target === privacyModal) privacyModal.classList.remove("open");
});
document.getElementById("coverNow").addEventListener("click", coverTab);

panicKeyButton.addEventListener("click", () => {
  capturingPanicKey = true;
  panicKeyButton.textContent = "Press key";
  panicKeyHint.textContent = "Choose a panic key";
});

document.addEventListener("keydown", (event) => {
  if (capturingPanicKey) {
    event.preventDefault();
    panicKey = event.key;
    capturingPanicKey = false;
    localStorage.setItem("neonPanicKey", panicKey);
    updatePanicKeyLabel();
    return;
  }
  if (event.key === panicKey && !document.querySelector(".privacy-modal.open")) coverTab();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && autoCover.checked) coverTab();
});

tabDisguise.addEventListener("change", () => {
  applyTabDisguise(tabDisguise.checked);
  localStorage.setItem("neonTabDisguise", tabDisguise.checked ? "1" : "0");
});
confirmLeave.addEventListener("change", updateBeforeUnload);
autoCover.addEventListener("change", () => localStorage.setItem("neonAutoCover", autoCover.checked ? "1" : "0"));
coverPreset.addEventListener("change", () => localStorage.setItem("neonCoverPreset", coverPreset.value));

const savedAutoCover = localStorage.getItem("neonAutoCover");
const savedDisguise = localStorage.getItem("neonTabDisguise");
const savedConfirmLeave = localStorage.getItem("neonConfirmLeave");
const savedCover = localStorage.getItem("neonCoverPreset");
if (savedAutoCover !== null) autoCover.checked = savedAutoCover === "1";
if (savedDisguise !== null) tabDisguise.checked = savedDisguise === "1";
if (savedConfirmLeave !== null) confirmLeave.checked = savedConfirmLeave === "1";
if (savedCover) coverPreset.value = savedCover;
updatePanicKeyLabel();
updateBeforeUnload();
applyTabDisguise(tabDisguise.checked);

document.querySelectorAll("[data-game]").forEach((button) => {
  button.addEventListener("click", () => openGame(button.dataset.game));
});
document.querySelector(".close-modal").addEventListener("click", closeGame);
modal.addEventListener("click", (event) => { if (event.target === modal) closeGame(); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeGame();
  if (event.key === "/" && document.activeElement.tagName !== "INPUT") {
    event.preventDefault();
    document.getElementById("searchInput").focus();
  }
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".game-card").forEach((card) => {
      card.style.display = filter === "all" || card.dataset.category === filter ? "" : "none";
    });
  });
});

document.getElementById("searchInput").addEventListener("input", (event) => {
  const query = event.target.value.toLowerCase();
  document.querySelectorAll(".game-card").forEach((card) => {
    card.style.display = card.dataset.name.includes(query) ? "" : "none";
  });
});

const launcherSelect = document.getElementById("launcherSelect");
const launcherFrame = document.getElementById("launcherFrame");
const launcherName = document.getElementById("launcherName");
const proxySelect = document.getElementById("proxySelect");

function launcherUrl() {
  const target = launcherSelect.value;
  const proxy = proxySelect.value;
  if (proxy === "direct") return target;
  return `${proxy}?url=${encodeURIComponent(target)}`;
}

function updateLauncher() {
  const selected = launcherSelect.options[launcherSelect.selectedIndex];
  const proxy = proxySelect.options[proxySelect.selectedIndex].textContent;
  launcherName.textContent = `${selected.textContent} · ${proxy}`;
  launcherFrame.src = launcherUrl();
}

launcherSelect.addEventListener("change", updateLauncher);
proxySelect.addEventListener("change", updateLauncher);

document.getElementById("openLauncher").addEventListener("click", () => {
  window.open(launcherUrl(), "_blank", "noopener,noreferrer");
});

let gameCleanup = () => {};

function openGame(game) {
  gameCleanup();
  modal.classList.add("open");
  if (game === "pulse") startPulse();
  if (game === "blocks") startBlocks();
  if (game === "word") startWord();
  if (game === "orbit") startOrbit();
}

function closeGame() {
  gameCleanup();
  gameCleanup = () => {};
  modal.classList.remove("open");
  stage.innerHTML = "";
  document.onkeydown = null;
}

function startPulse() {
  title.textContent = "Pulse Tap";
  let score = 0, time = 20, target = Math.floor(Math.random() * 9);
  stage.innerHTML = `<div class="pulse-game"><div class="game-meta"><span>Score <b id="pulseScore">0</b></span><span>Time <b id="pulseTime">20</b></span></div><p>Tap the glowing tile!</p><div class="pulse-board">${Array.from({ length: 9 }, (_, i) => `<button aria-label="Tile ${i + 1}" data-tile="${i}"></button>`).join("")}</div></div>`;
  const tiles = [...stage.querySelectorAll("[data-tile]")];
  function showTarget() {
    tiles.forEach((tile, i) => tile.classList.toggle("target", i === target));
  }
  tiles.forEach((tile) => tile.addEventListener("click", () => {
    if (time <= 0) return;
    if (Number(tile.dataset.tile) === target) {
      score += 1;
      document.getElementById("pulseScore").textContent = score;
      target = Math.floor(Math.random() * 9);
      showTarget();
    } else {
      score = Math.max(0, score - 1);
      document.getElementById("pulseScore").textContent = score;
    }
  }));
  showTarget();
  const timer = setInterval(() => {
    time -= 1;
    document.getElementById("pulseTime").textContent = time;
    if (time === 0) {
      clearInterval(timer);
      stage.querySelector(".pulse-game").innerHTML = `<p class="eyebrow">Final score</p><div class="game-result">${score}</div><button class="play-button restart-game">Play again <b>↻</b></button>`;
      stage.querySelector(".restart-game").addEventListener("click", startPulse);
    }
  }, 1000);
  gameCleanup = () => clearInterval(timer);
}

function startBlocks() {
  title.textContent = "Block Drop";
  const dimension = 8;
  const shapes = [
    [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [0, 1]],
    [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]
  ];
  let board = Array.from({ length: dimension * dimension }, () => false);
  let score = 0, selected = 0, pieces = [];
  stage.innerHTML = `<div class="blocks-game"><div class="game-meta"><span>Score <b id="blocksScore">0</b></span><button class="text-button" id="blocksReset">Restart</button></div><div class="blocks-board">${board.map((_, i) => `<button data-cell="${i}" aria-label="Cell ${i + 1}"></button>`).join("")}</div><p class="blocks-hint">Choose a piece, then tap a starting cell.</p><div class="piece-tray" id="pieceTray"></div></div>`;
  const cells = [...stage.querySelectorAll("[data-cell]")];

  function canPlace(shape, x, y, current = board) {
    return shape.every(([dx, dy]) => {
      const xx = x + dx, yy = y + dy;
      return xx >= 0 && xx < dimension && yy >= 0 && yy < dimension && !current[yy * dimension + xx];
    });
  }

  function renderPieces() {
    const tray = document.getElementById("pieceTray");
    tray.innerHTML = pieces.map((shape, i) => `<button class="piece-option${i === selected ? " selected" : ""}" data-piece="${i}" aria-label="Select piece ${i + 1}" ${shape ? "" : "disabled"}><span class="piece-shape">${(shape || []).map(([x, y]) => `<i style="left:${x * 15}px;top:${y * 15}px"></i>`).join("")}</span></button>`).join("");
    tray.querySelectorAll("[data-piece]").forEach((button) => button.addEventListener("click", () => {
      selected = Number(button.dataset.piece);
      renderPieces();
    }));
  }

  function refillPieces() {
    pieces = Array.from({ length: 3 }, () => shapes[Math.floor(Math.random() * shapes.length)]);
    selected = 0;
    renderPieces();
  }

  function placeAt(index) {
    const shape = pieces[selected];
    if (!shape) return;
    const x = index % dimension, y = Math.floor(index / dimension);
    if (!canPlace(shape, x, y)) return;
    shape.forEach(([dx, dy]) => { board[(y + dy) * dimension + x + dx] = true; });
    score += shape.length;
    let rows = [];
    for (let row = 0; row < dimension; row++) if (board.slice(row * dimension, (row + 1) * dimension).every(Boolean)) rows.push(row);
    let columns = [];
    for (let col = 0; col < dimension; col++) if (Array.from({ length: dimension }, (_, row) => board[row * dimension + col]).every(Boolean)) columns.push(col);
    rows.forEach((row) => { for (let col = 0; col < dimension; col++) board[row * dimension + col] = false; });
    columns.forEach((col) => { for (let row = 0; row < dimension; row++) board[row * dimension + col] = false; });
    score += (rows.length + columns.length) * dimension * 2;
    cells.forEach((cell, i) => cell.classList.toggle("filled", board[i]));
    document.getElementById("blocksScore").textContent = score;
    pieces[selected] = null;
    if (pieces.every((piece) => piece === null)) refillPieces();
    else {
      selected = pieces.findIndex((piece) => piece !== null);
      renderPieces();
      const anyMove = pieces.some((piece) => piece && board.some((_, cell) => canPlace(piece, cell % dimension, Math.floor(cell / dimension))));
      if (!anyMove) {
        stage.querySelector(".blocks-hint").textContent = "No more moves — restart to play again.";
        pieces = [];
        renderPieces();
      }
    }
  }
  cells.forEach((cell) => cell.addEventListener("click", () => placeAt(Number(cell.dataset.cell))));
  document.getElementById("blocksReset").addEventListener("click", startBlocks);
  refillPieces();
}

function startWord() {
  title.textContent = "Word Surge";
  const words = ["PLANET", "GARDEN", "POCKET", "BRIGHT", "STREAM", "PUZZLE", "MARKET", "JUNGLE", "SILVER", "ROCKET", "CANDLE", "WINTER"];
  let score = 0, time = 35, answer = "";
  stage.innerHTML = `<form class="word-game"><div class="game-meta"><span>Score <b id="wordScore">0</b></span><span>Time <b id="wordTime">35</b></span></div><p>Unscramble the letters</p><div class="scrambled-word" id="scrambledWord"></div><div class="word-entry"><input id="wordInput" type="text" autocomplete="off" placeholder="Your guess" maxlength="8" aria-label="Enter unscrambled word"><button class="play-button" type="submit">Guess <b>↗</b></button></div><div class="word-feedback" id="wordFeedback" aria-live="polite"></div></form>`;
  const input = document.getElementById("wordInput");
  function nextWord() {
    answer = words[Math.floor(Math.random() * words.length)];
    let mixed = answer;
    while (mixed === answer) mixed = answer.split("").sort(() => Math.random() - .5).join("");
    document.getElementById("scrambledWord").textContent = mixed.split("").join(" ");
    input.value = "";
    input.focus();
  }
  stage.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value.trim().toUpperCase() === answer) {
      score += answer.length * 10;
      document.getElementById("wordScore").textContent = score;
      document.getElementById("wordFeedback").textContent = "Nice! Next word…";
      nextWord();
    } else {
      document.getElementById("wordFeedback").textContent = "Not quite — try again.";
    }
  });
  nextWord();
  const timer = setInterval(() => {
    time -= 1;
    document.getElementById("wordTime").textContent = time;
    if (time === 0) {
      clearInterval(timer);
      stage.querySelector(".word-game").innerHTML = `<p class="eyebrow">Final score</p><div class="game-result">${score}</div><button class="play-button restart-game" type="button">Play again <b>↻</b></button>`;
      stage.querySelector(".restart-game").addEventListener("click", startWord);
    }
  }, 1000);
  gameCleanup = () => clearInterval(timer);
}

function startOrbit() {
  title.textContent = "Orbit Dash";
  stage.innerHTML = `<div class="orbit-game"><div class="game-meta"><span>Score <b id="orbitScore">0</b></span><span>Time <b id="orbitTime">30</b></span></div><canvas id="orbitCanvas" width="360" height="360" aria-label="Orbit Dash game"></canvas><div class="orbit-controls"><button data-lane="-1" aria-label="Move left">←</button><button data-lane="1" aria-label="Move right">→</button></div><p>Move between lanes and dodge the sparks.</p></div>`;
  const canvas = document.getElementById("orbitCanvas"), ctx = canvas.getContext("2d");
  let lane = 1, score = 0, time = 30, obstacles = [], ended = false;
  function draw() {
    ctx.fillStyle = "#090c10";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    [60, 180, 300].forEach((x) => {
      ctx.strokeStyle = "rgba(102,242,255,.13)";
      ctx.beginPath(); ctx.arc(x, 310, 20, Math.PI, 0); ctx.stroke();
    });
    obstacles.forEach((obstacle) => {
      ctx.fillStyle = "#ff5dca"; ctx.shadowColor = "#ff5dca"; ctx.shadowBlur = 12;
      ctx.fillRect([60, 180, 300][obstacle.lane] - 9, obstacle.y, 18, 18);
    });
    ctx.fillStyle = "#66f2ff"; ctx.shadowColor = "#66f2ff"; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc([60, 180, 300][lane], 310, 12, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  function move(amount) { lane = Math.max(0, Math.min(2, lane + amount)); }
  function onKey(event) {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") move(-1);
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") move(1);
  }
  document.addEventListener("keydown", onKey);
  stage.querySelectorAll("[data-lane]").forEach((button) => button.addEventListener("click", () => move(Number(button.dataset.lane))));
  const spawnTimer = setInterval(() => {
    if (!ended) obstacles.push({ lane: Math.floor(Math.random() * 3), y: -20 });
  }, 680);
  const gameTimer = setInterval(() => {
    if (ended) return;
    if (obstacles.some((obstacle) => obstacle.lane === lane && obstacle.y > 285 && obstacle.y < 330)) {
      ended = true;
      stage.querySelector(".orbit-game").innerHTML = `<p class="eyebrow">Run over</p><div class="game-result">${score}</div><button class="play-button restart-game" type="button">Play again <b>↻</b></button>`;
      stage.querySelector(".restart-game").addEventListener("click", () => { gameCleanup(); startOrbit(); });
    } else {
      time -= 1;
      document.getElementById("orbitTime").textContent = time;
      if (time === 0) {
        ended = true;
        stage.querySelector(".orbit-game").innerHTML = `<p class="eyebrow">Time's up</p><div class="game-result">${score}</div><button class="play-button restart-game" type="button">Play again <b>↻</b></button>`;
        stage.querySelector(".restart-game").addEventListener("click", () => { gameCleanup(); startOrbit(); });
      }
    }
  }, 1000);
  const animation = setInterval(() => {
    if (!ended) {
      obstacles.forEach((obstacle) => { obstacle.y += 4; });
      obstacles = obstacles.filter((obstacle) => obstacle.y < 360);
      score += 1;
      document.getElementById("orbitScore").textContent = score;
      if (obstacles.some((obstacle) => obstacle.lane === lane && obstacle.y > 285 && obstacle.y < 330)) {
        ended = true;
        stage.querySelector(".orbit-game").innerHTML = `<p class="eyebrow">Run over</p><div class="game-result">${score}</div><button class="play-button restart-game" type="button">Play again <b>↻</b></button>`;
        stage.querySelector(".restart-game").addEventListener("click", () => { gameCleanup(); startOrbit(); });
      }
      draw();
    }
  }, 50);
  gameCleanup = () => {
    clearInterval(spawnTimer);
    clearInterval(gameTimer);
    clearInterval(animation);
    document.removeEventListener("keydown", onKey);
  };
}
