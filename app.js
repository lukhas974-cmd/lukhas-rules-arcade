const modal = document.getElementById("gameModal");
const stage = document.getElementById("gameStage");
const title = document.getElementById("gameTitle");
let gameCleanup = () => {};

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
document.querySelector("#gameModal .close-modal").addEventListener("click", closeGame);
modal.addEventListener("click", (event) => { if (event.target === modal) closeGame(); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeGame();
  if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.getElementById("searchInput").focus();
  }
});

document.querySelectorAll(".category-link").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-link").forEach((item) => item.classList.remove("active"));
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

const searchEngines = {
  google: "https://www.google.com/search?q=",
  duckduckgo: "https://duckduckgo.com/?q=",
  brave: "https://search.brave.com/search?q=",
  bing: "https://www.bing.com/search?q="
};
const engineSelect = document.getElementById("searchEngine");
const savedEngine = localStorage.getItem("lukhasSearchEngine");
if (savedEngine && Object.hasOwn(searchEngines, savedEngine)) engineSelect.value = savedEngine;
engineSelect.addEventListener("change", () => localStorage.setItem("lukhasSearchEngine", engineSelect.value));
document.getElementById("webSearchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = document.getElementById("webSearchQuery").value.trim();
  if (!query) return;
  window.location.assign(searchEngines[engineSelect.value] + encodeURIComponent(query));
});

function openGame(game) {
  gameCleanup();
  gameCleanup = () => {};
  modal.classList.add("open");
  if (game === "snake") startSnake();
  if (game === "2048") start2048();
  if (game === "mines") startMines();
  if (game === "pong") startPong();
  if (game === "memory") startMemory();
  if (game === "slide") startSlide();
  if (game === "math") startMath();
  if (game === "word") startWord();
  if (game === "reaction") startReaction();
  if (game === "whack") startWhack();
  if (game === "simon") startSimon();
  if (game === "ttt") startTicTacToe();
}

function closeGame() {
  gameCleanup();
  gameCleanup = () => {};
  modal.classList.remove("open");
  stage.innerHTML = "";
}

function restartGame(start) {
  gameCleanup();
  gameCleanup = () => {};
  start();
}

function startSnake() {
  title.textContent = "Snake";
  stage.innerHTML = `<div class="classic-game snake-game"><div class="game-meta"><span>Score <b id="snakeScore">0</b></span><button class="text-button" data-restart>Restart</button></div><canvas id="snakeCanvas" width="360" height="360" aria-label="Snake game board"></canvas><div class="game-controls"><button data-dir="up" aria-label="Up">↑</button></div><div class="game-controls"><button data-dir="left" aria-label="Left">←</button><button data-dir="down" aria-label="Down">↓</button><button data-dir="right" aria-label="Right">→</button></div><p class="game-hint">Use arrow keys or the buttons.</p></div>`;
  const canvas = document.getElementById("snakeCanvas"), ctx = canvas.getContext("2d"), cell = 20, cells = 18;
  let snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
  let direction = { x: 1, y: 0 }, nextDirection = direction, score = 0, food = spawnFood();
  let ended = false;

  function spawnFood() {
    let position;
    do { position = { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) }; }
    while (snake.some((part) => part.x === position.x && part.y === position.y));
    return position;
  }
  function draw() {
    ctx.fillStyle = "#090c10"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ff5dca"; ctx.shadowColor = "#ff5dca"; ctx.shadowBlur = 12;
    ctx.fillRect(food.x * cell + 4, food.y * cell + 4, cell - 8, cell - 8);
    ctx.shadowBlur = 0;
    snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? "#66f2ff" : "#8affc1";
      ctx.fillRect(part.x * cell + 2, part.y * cell + 2, cell - 4, cell - 4);
    });
    if (ended) {
      ctx.fillStyle = "rgba(8,10,15,.72)"; ctx.fillRect(0, 0, 360, 360);
      ctx.fillStyle = "#fff"; ctx.font = "700 24px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Game over", 180, 180);
    }
  }
  function turn(name) {
    const directions = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
    const candidate = directions[name];
    if (candidate && candidate.x !== -direction.x && candidate.y !== -direction.y) nextDirection = candidate;
  }
  function onKey(event) {
    const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
    if (map[event.key]) { event.preventDefault(); turn(map[event.key]); }
  }
  function step() {
    if (ended) return;
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const eating = head.x === food.x && head.y === food.y;
    if (head.x < 0 || head.x >= cells || head.y < 0 || head.y >= cells ||
      snake.slice(0, eating ? undefined : -1).some((part) => part.x === head.x && part.y === head.y)) {
      ended = true; draw(); return;
    }
    snake.unshift(head);
    if (eating) {
      score += 1; document.getElementById("snakeScore").textContent = score; food = spawnFood();
    } else snake.pop();
    draw();
  }
  document.addEventListener("keydown", onKey);
  stage.querySelectorAll("[data-dir]").forEach((button) => button.addEventListener("click", () => turn(button.dataset.dir)));
  stage.querySelector("[data-restart]").addEventListener("click", () => restartGame(startSnake));
  draw();
  const timer = setInterval(step, 115);
  gameCleanup = () => { clearInterval(timer); document.removeEventListener("keydown", onKey); };
}

function start2048() {
  title.textContent = "2048";
  let board, score, ended;
  const bestKey = "lukhas2048Best";
  const best = Number(localStorage.getItem(bestKey) || 0);
  stage.innerHTML = `<div class="classic-game"><div class="game-meta"><span>Score <b id="score2048">0</b></span><span>Best <b id="best2048">${best}</b></span></div><div class="game-actions"><button class="text-button" data-new>New game</button></div><div class="tile-board" id="tileBoard"></div><p class="game-hint">Use arrow keys or swipe to move the tiles.</p></div>`;
  const boardElement = document.getElementById("tileBoard");
  function spawn() {
    const empty = board.map((value, index) => value ? -1 : index).filter((index) => index >= 0);
    if (empty.length) board[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < .9 ? 2 : 4;
  }
  function render() {
    boardElement.innerHTML = board.map((value, index) => `<button data-value="${value || ""}" aria-label="Cell ${index + 1}${value ? `, ${value}` : ""}">${value || ""}</button>`).join("");
    document.getElementById("score2048").textContent = score;
    document.getElementById("best2048").textContent = Math.max(best, score);
  }
  function reset() { board = Array(16).fill(0); score = 0; ended = false; spawn(); spawn(); render(); }
  function move(direction) {
    if (ended) return;
    const before = board.join(",");
    for (let line = 0; line < 4; line++) {
      const indices = Array.from({ length: 4 }, (_, i) => {
        if (direction === "left") return line * 4 + i;
        if (direction === "right") return line * 4 + (3 - i);
        if (direction === "up") return i * 4 + line;
        return (3 - i) * 4 + line;
      });
      const values = indices.map((index) => board[index]).filter(Boolean);
      const merged = [];
      for (let i = 0; i < values.length; i++) {
        if (values[i] === values[i + 1]) {
          merged.push(values[i] * 2); score += values[i] * 2; i++;
        } else merged.push(values[i]);
      }
      indices.forEach((index, i) => { board[index] = merged[i] || 0; });
    }
    if (before === board.join(",")) return;
    spawn();
    const currentBest = Number(localStorage.getItem(bestKey) || 0);
    if (score > currentBest) localStorage.setItem(bestKey, String(score));
    render();
    const canMove = board.includes(0) || board.some((value, index) =>
      (index % 4 < 3 && value === board[index + 1]) || (index < 12 && value === board[index + 4]));
    if (!canMove) {
      ended = true;
      stage.querySelector(".game-hint").textContent = "No moves left — start a new game.";
    }
  }
  function onKey(event) {
    const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
    if (directions[event.key]) { event.preventDefault(); move(directions[event.key]); }
  }
  let startX = 0, startY = 0;
  boardElement.addEventListener("pointerdown", (event) => { startX = event.clientX; startY = event.clientY; });
  boardElement.addEventListener("pointerup", (event) => {
    const dx = event.clientX - startX, dy = event.clientY - startY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  });
  document.addEventListener("keydown", onKey);
  stage.querySelector("[data-new]").addEventListener("click", reset);
  reset();
  gameCleanup = () => document.removeEventListener("keydown", onKey);
}

function startMines() {
  title.textContent = "Minesweeper";
  const width = 9, height = 9, mineCount = 10;
  let mines, revealed, flags, started = false, ended = false, flagMode = false;
  stage.innerHTML = `<div class="mines-game"><div class="game-meta"><span>Mines <b id="mineCount">${mineCount}</b></span><button class="text-button" data-new>New game</button></div><div class="game-actions"><button class="text-button" id="flagMode">Flag mode: off</button></div><div class="mine-board" id="mineBoard"></div><p class="game-message" id="mineMessage">Tap a tile to begin. First tap is safe.</p></div>`;
  const boardElement = document.getElementById("mineBoard");
  function reset() {
    mines = Array(width * height).fill(false);
    revealed = Array(width * height).fill(false);
    flags = Array(width * height).fill(false);
    started = false; ended = false; flagMode = false;
    document.getElementById("flagMode").textContent = "Flag mode: off";
    document.getElementById("mineCount").textContent = mineCount;
    document.getElementById("mineMessage").textContent = "Tap a tile to begin. First tap is safe.";
    render();
  }
  function neighbors(index) {
    const x = index % width, y = Math.floor(index / width), found = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if ((dx || dy) && xx >= 0 && xx < width && yy >= 0 && yy < height) found.push(yy * width + xx);
    }
    return found;
  }
  function plantMines(safeIndex) {
    const excluded = new Set([safeIndex, ...neighbors(safeIndex)]);
    let planted = 0;
    while (planted < mineCount) {
      const index = Math.floor(Math.random() * mines.length);
      if (!mines[index] && !excluded.has(index)) { mines[index] = true; planted++; }
    }
    started = true;
  }
  function reveal(index) {
    if (ended || flags[index] || revealed[index]) return;
    if (!started) plantMines(index);
    if (mines[index]) {
      ended = true;
      revealed[index] = true;
      document.getElementById("mineMessage").textContent = "Boom! Start a new board to try again.";
      render();
      return;
    }
    const queue = [index];
    while (queue.length) {
      const current = queue.pop();
      if (revealed[current] || flags[current] || mines[current]) continue;
      revealed[current] = true;
      if (neighbors(current).filter((neighbor) => mines[neighbor]).length === 0) {
        neighbors(current).forEach((neighbor) => { if (!revealed[neighbor]) queue.push(neighbor); });
      }
    }
    const safeCells = mines.filter((mine) => !mine).length;
    if (revealed.filter(Boolean).length === safeCells) {
      ended = true;
      document.getElementById("mineMessage").textContent = "Board cleared — you win!";
    }
    render();
  }
  function toggleFlag(index) {
    if (ended || revealed[index]) return;
    flags[index] = !flags[index];
    document.getElementById("mineCount").textContent = mineCount - flags.filter(Boolean).length;
    render();
  }
  function render() {
    boardElement.innerHTML = mines.map((mine, index) => {
      const adjacent = revealed[index] ? neighbors(index).filter((neighbor) => mines[neighbor]).length : "";
      const classes = [revealed[index] ? "revealed" : "", flags[index] ? "flagged" : "", ended && mine ? "mine-hit" : ""].filter(Boolean).join(" ");
      const text = flags[index] && !revealed[index] ? "⚑" : revealed[index] && mine ? "✹" : adjacent || "";
      return `<button class="${classes}" data-mine-cell="${index}" aria-label="Cell ${index + 1}${flags[index] ? ", flagged" : ""}${revealed[index] && adjacent ? `, ${adjacent} nearby mines` : ""}">${text}</button>`;
    }).join("");
    boardElement.querySelectorAll("[data-mine-cell]").forEach((button) => {
      const index = Number(button.dataset.mineCell);
      button.addEventListener("click", () => flagMode ? toggleFlag(index) : reveal(index));
      button.addEventListener("contextmenu", (event) => { event.preventDefault(); toggleFlag(index); });
    });
  }
  stage.querySelector("[data-new]").addEventListener("click", reset);
  document.getElementById("flagMode").addEventListener("click", (event) => {
    flagMode = !flagMode;
    event.currentTarget.textContent = `Flag mode: ${flagMode ? "on" : "off"}`;
  });
  reset();
}

function startPong() {
  title.textContent = "Pong";
  stage.innerHTML = `<div class="pong-game"><div class="game-meta"><span>You <b id="pongPlayer">0</b></span><span>CPU <b id="pongCpu">0</b></span></div><canvas id="pongCanvas" width="480" height="300" aria-label="Pong court"></canvas><div class="game-controls"><button data-paddle="-1" aria-label="Move paddle up">↑</button><button data-paddle="1" aria-label="Move paddle down">↓</button></div><p class="game-hint">Move with ↑ and ↓, or use the buttons. First to 5 wins.</p><button class="text-button" data-new>New match</button></div>`;
  const canvas = document.getElementById("pongCanvas"), ctx = canvas.getContext("2d");
  let playerY = 120, cpuY = 120, ballX = 240, ballY = 150, vx = 3.2, vy = 2.2;
  let playerScore = 0, cpuScore = 0, finished = false, frame;
  const paddleHeight = 60;
  function resetBall(direction) {
    ballX = 240; ballY = 150; vx = 3.2 * direction; vy = (Math.random() * 3) - 1.5;
  }
  function draw() {
    ctx.fillStyle = "#090c10"; ctx.fillRect(0, 0, 480, 300);
    ctx.strokeStyle = "rgba(102,242,255,.25)"; ctx.setLineDash([7, 8]);
    ctx.beginPath(); ctx.moveTo(240, 0); ctx.lineTo(240, 300); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#66f2ff"; ctx.fillRect(16, playerY, 9, paddleHeight);
    ctx.fillStyle = "#9e7cff"; ctx.fillRect(455, cpuY, 9, paddleHeight);
    ctx.fillStyle = "#fff"; ctx.shadowColor = "#66f2ff"; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(ballX, ballY, 7, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    if (finished) {
      ctx.fillStyle = "rgba(8,10,15,.72)"; ctx.fillRect(0, 0, 480, 300);
      ctx.fillStyle = "#fff"; ctx.font = "700 24px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(playerScore > cpuScore ? "You win!" : "CPU wins!", 240, 150);
    }
  }
  function onKey(event) {
    if (event.key === "ArrowUp") { event.preventDefault(); playerY = Math.max(0, playerY - 18); }
    if (event.key === "ArrowDown") { event.preventDefault(); playerY = Math.min(300 - paddleHeight, playerY + 18); }
  }
  function animate() {
    if (!finished) {
      ballX += vx; ballY += vy;
      if (ballY < 7 || ballY > 293) vy *= -1;
      cpuY += Math.sign(ballY - (cpuY + paddleHeight / 2)) * 2;
      cpuY = Math.max(0, Math.min(300 - paddleHeight, cpuY));
      if (vx < 0 && ballX < 32 && ballY >= playerY && ballY <= playerY + paddleHeight) { vx = Math.abs(vx) * 1.04; vy += (ballY - playerY - paddleHeight / 2) * .06; }
      if (vx > 0 && ballX > 448 && ballY >= cpuY && ballY <= cpuY + paddleHeight) { vx = -Math.abs(vx) * 1.02; vy += (ballY - cpuY - paddleHeight / 2) * .05; }
      if (ballX < 0) { cpuScore++; resetBall(1); }
      if (ballX > 480) { playerScore++; resetBall(-1); }
      document.getElementById("pongPlayer").textContent = playerScore;
      document.getElementById("pongCpu").textContent = cpuScore;
      if (playerScore >= 5 || cpuScore >= 5) finished = true;
    }
    draw();
    if (!finished) frame = requestAnimationFrame(animate);
  }
  document.addEventListener("keydown", onKey);
  stage.querySelectorAll("[data-paddle]").forEach((button) => button.addEventListener("click", () => {
    playerY = Math.max(0, Math.min(300 - paddleHeight, playerY + Number(button.dataset.paddle) * 24));
  }));
  stage.querySelector("[data-new]").addEventListener("click", () => restartGame(startPong));
  animate();
  gameCleanup = () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", onKey); };
}

function startMemory() {
  title.textContent = "Memory Match";
  const symbols = ["◆", "●", "▲", "■", "★", "♥"];
  const cards = [...symbols, ...symbols].sort(() => Math.random() - .5);
  let first = null, locked = false, matched = 0, moves = 0;
  stage.innerHTML = `<div class="classic-game"><div class="game-meta"><span>Pairs <b id="memoryPairs">0/6</b></span><span>Moves <b id="memoryMoves">0</b></span></div><div class="game-actions"><button class="text-button" data-new>New game</button></div><div class="memory-board">${cards.map((symbol, i) => `<button data-card="${i}" data-symbol="${symbol}" aria-label="Hidden card ${i + 1}">?</button>`).join("")}</div><p class="game-message" id="memoryMessage">Find all six pairs.</p></div>`;
  const buttons = [...stage.querySelectorAll("[data-card]")];
  buttons.forEach((button) => button.addEventListener("click", () => {
    if (locked || button.classList.contains("matched") || button === first) return;
    button.textContent = button.dataset.symbol;
    button.classList.add("revealed");
    if (!first) { first = button; return; }
    moves += 1;
    document.getElementById("memoryMoves").textContent = moves;
    if (first.dataset.symbol === button.dataset.symbol) {
      first.classList.add("matched"); button.classList.add("matched"); first = null; matched += 1;
      document.getElementById("memoryPairs").textContent = `${matched}/6`;
      if (matched === 6) document.getElementById("memoryMessage").textContent = `All pairs found in ${moves} moves!`;
    } else {
      locked = true;
      const previous = first;
      setTimeout(() => {
        previous.textContent = "?"; button.textContent = "?";
        previous.classList.remove("revealed"); button.classList.remove("revealed");
        first = null; locked = false;
      }, 700);
    }
  }));
  stage.querySelector("[data-new]").addEventListener("click", () => restartGame(startMemory));
}

function startSlide() {
  title.textContent = "Slide 15";
  let board = [], moves = 0;
  stage.innerHTML = `<div class="classic-game"><div class="game-meta"><span>Moves <b id="slideMoves">0</b></span><button class="text-button" data-new>New puzzle</button></div><div class="slide-board" id="slideBoard"></div><p class="game-message" id="slideMessage">Slide tiles into the empty space to sort 1–15.</p></div>`;
  const boardElement = document.getElementById("slideBoard");
  function solvedBoard() { return [...Array.from({ length: 15 }, (_, i) => i + 1), 0]; }
  function adjacent(indexA, indexB) {
    return Math.abs(indexA % 4 - indexB % 4) + Math.abs(Math.floor(indexA / 4) - Math.floor(indexB / 4)) === 1;
  }
  function render() {
    boardElement.innerHTML = board.map((value, i) => `<button data-slide="${i}" class="${value === 0 ? "empty" : ""}" aria-label="${value ? `Tile ${value}` : "Empty space"}">${value || ""}</button>`).join("");
    boardElement.querySelectorAll("[data-slide]").forEach((button) => button.addEventListener("click", () => {
      const index = Number(button.dataset.slide), emptyIndex = board.indexOf(0);
      if (!adjacent(index, emptyIndex)) return;
      [board[index], board[emptyIndex]] = [board[emptyIndex], board[index]];
      moves += 1;
      document.getElementById("slideMoves").textContent = moves;
      render();
      if (board.every((value, i) => value === (i === 15 ? 0 : i + 1))) {
        document.getElementById("slideMessage").textContent = `Solved in ${moves} moves!`;
      }
    }));
  }
  function reset() {
    board = solvedBoard();
    let previous = -1;
    for (let i = 0; i < 120; i++) {
      const emptyIndex = board.indexOf(0);
      const choices = board.map((_, index) => index).filter((index) => adjacent(index, emptyIndex) && index !== previous);
      const chosen = choices[Math.floor(Math.random() * choices.length)];
      [board[chosen], board[emptyIndex]] = [board[emptyIndex], board[chosen]];
      previous = emptyIndex;
    }
    moves = 0;
    document.getElementById("slideMoves").textContent = "0";
    document.getElementById("slideMessage").textContent = "Slide tiles into the empty space to sort 1–15.";
    render();
  }
  stage.querySelector("[data-new]").addEventListener("click", reset);
  reset();
}

function startMath() {
  title.textContent = "Math Blitz";
  let score = 0, time = 30, answer = 0;
  stage.innerHTML = `<div class="classic-game"><div class="game-meta"><span>Score <b id="mathScore">0</b></span><span>Time <b id="mathTime">30</b></span></div><p class="game-hint">Solve as many as you can.</p><div class="math-question" id="mathQuestion"></div><div class="math-answers" id="mathAnswers"></div></div>`;
  function nextQuestion() {
    const a = Math.floor(Math.random() * 12) + 2, b = Math.floor(Math.random() * 12) + 2;
    const multiply = Math.random() > .5;
    answer = multiply ? a * b : a + b;
    document.getElementById("mathQuestion").textContent = `${a} ${multiply ? "×" : "+"} ${b}`;
    const choices = new Set([answer]);
    while (choices.size < 4) choices.add(Math.max(0, answer + Math.floor(Math.random() * 15) - 7));
    document.getElementById("mathAnswers").innerHTML = [...choices].sort(() => Math.random() - .5).map((value) => `<button data-answer="${value}">${value}</button>`).join("");
    document.querySelectorAll("[data-answer]").forEach((button) => button.addEventListener("click", () => {
      if (time <= 0) return;
      if (Number(button.dataset.answer) === answer) {
        score += 10;
        document.getElementById("mathScore").textContent = score;
      }
      nextQuestion();
    }));
  }
  nextQuestion();
  const timer = setInterval(() => {
    time -= 1;
    document.getElementById("mathTime").textContent = time;
    if (time === 0) {
      clearInterval(timer);
      stage.querySelector(".classic-game").innerHTML = `<p class="eyebrow">Final score</p><div class="game-result">${score}</div><button class="play-button restart-game">Play again <b>↻</b></button>`;
      stage.querySelector(".restart-game").addEventListener("click", () => restartGame(startMath));
    }
  }, 1000);
  gameCleanup = () => clearInterval(timer);
}

function startWord() {
  title.textContent = "Word Scramble";
  const words = ["PLANET", "GARDEN", "POCKET", "BRIGHT", "STREAM", "PUZZLE", "MARKET", "JUNGLE", "SILVER", "ROCKET", "CANDLE", "WINTER"];
  let answer = "", score = 0, round = 0;
  stage.innerHTML = `<form class="classic-game word-game"><div class="game-meta"><span>Score <b id="wordScore">0</b></span><span>Round <b id="wordRound">1/10</b></span></div><p class="game-hint">Unscramble the letters.</p><div class="scrambled-word" id="scrambledWord"></div><div class="word-entry"><input id="wordInput" type="text" autocomplete="off" placeholder="Your guess" maxlength="8" aria-label="Enter unscrambled word"><button class="play-button" type="submit">Guess <b>↗</b></button></div><div class="word-feedback" id="wordFeedback" aria-live="polite"></div></form>`;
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
    if (input.value.trim().toUpperCase() !== answer) {
      document.getElementById("wordFeedback").textContent = "Not quite. Try another guess.";
      return;
    }
    score += 10; round += 1;
    document.getElementById("wordScore").textContent = score;
    if (round === 10) {
      stage.querySelector(".word-game").innerHTML = `<p class="eyebrow">All words solved</p><div class="game-result">${score}</div><button class="play-button restart-game" type="button">Play again <b>↻</b></button>`;
      stage.querySelector(".restart-game").addEventListener("click", () => restartGame(startWord));
      return;
    }
    document.getElementById("wordRound").textContent = `${round + 1}/10`;
    document.getElementById("wordFeedback").textContent = "Correct! Next word…";
    nextWord();
  });
  nextWord();
}

function startReaction() {
  title.textContent = "Reaction Rush";
  let state = "idle", startedAt = 0, tries = 0, total = 0, timeout;
  stage.innerHTML = `<div class="classic-game reaction-game"><div class="game-meta"><span>Round <b id="reactionRound">1/5</b></span><span>Average <b id="reactionAverage">—</b></span></div><button class="reaction-button" id="reactionButton">Tap to start</button><p class="game-message" id="reactionMessage">Wait for green, then tap quickly.</p></div>`;
  const button = document.getElementById("reactionButton");
  function begin() {
    state = "waiting"; button.classList.remove("ready"); button.textContent = "Wait…";
    document.getElementById("reactionMessage").textContent = "Wait for green…";
    timeout = setTimeout(() => {
      if (state !== "waiting") return;
      state = "ready"; startedAt = performance.now(); button.classList.add("ready"); button.textContent = "TAP!";
    }, 900 + Math.random() * 2200);
  }
  button.addEventListener("click", () => {
    if (state === "done") return;
    if (state === "idle") { begin(); return; }
    if (state === "waiting") {
      clearTimeout(timeout); state = "idle"; button.textContent = "Too soon — try again"; button.classList.remove("ready");
      document.getElementById("reactionMessage").textContent = "Tap the button to retry.";
      return;
    }
    const reaction = Math.round(performance.now() - startedAt);
    total += reaction; tries += 1;
    document.getElementById("reactionAverage").textContent = `${Math.round(total / tries)} ms`;
    if (tries === 5) {
      state = "done"; button.textContent = `${Math.round(total / tries)} ms`; button.classList.remove("ready");
      document.getElementById("reactionMessage").textContent = "Five rounds complete!";
      const again = document.createElement("button");
      again.className = "text-button"; again.textContent = "Play again"; again.addEventListener("click", () => restartGame(startReaction));
      stage.querySelector(".reaction-game").append(again);
      return;
    }
    state = "idle";
    document.getElementById("reactionRound").textContent = `${tries + 1}/5`;
    button.classList.remove("ready"); button.textContent = `${reaction} ms — next`;
  });
  gameCleanup = () => clearTimeout(timeout);
}

function startWhack() {
  title.textContent = "Whack-a-Tile";
  let time = 20, score = 0, target = Math.floor(Math.random() * 9), ended = false;
  stage.innerHTML = `<div class="classic-game whack-game"><div class="game-meta"><span>Score <b id="whackScore">0</b></span><span>Time <b id="whackTime">20</b></span></div><p class="game-hint">Tap the lit tile!</p><div class="whack-board">${Array.from({ length: 9 }, (_, i) => `<button data-whack="${i}" aria-label="Tile ${i + 1}"></button>`).join("")}</div></div>`;
  const cells = [...stage.querySelectorAll("[data-whack]")];
  function render() { cells.forEach((cell, i) => cell.classList.toggle("target", i === target)); }
  cells.forEach((cell) => cell.addEventListener("click", () => {
    if (ended) return;
    if (Number(cell.dataset.whack) === target) {
      score += 1; target = Math.floor(Math.random() * 9);
      document.getElementById("whackScore").textContent = score;
      render();
    }
  }));
  render();
  const moveTimer = setInterval(() => { if (!ended) { target = Math.floor(Math.random() * 9); render(); } }, 700);
  const timer = setInterval(() => {
    time -= 1; document.getElementById("whackTime").textContent = time;
    if (time === 0) {
      ended = true; clearInterval(timer); clearInterval(moveTimer);
      stage.querySelector(".whack-game").innerHTML = `<p class="eyebrow">Final score</p><div class="game-result">${score}</div><button class="play-button restart-game">Play again <b>↻</b></button>`;
      stage.querySelector(".restart-game").addEventListener("click", () => restartGame(startWhack));
    }
  }, 1000);
  gameCleanup = () => { clearInterval(timer); clearInterval(moveTimer); };
}

function startSimon() {
  title.textContent = "Simon Sequence";
  const colors = ["green", "red", "yellow", "blue"];
  let sequence = [], position = 0, accepting = false, active = true, timeouts = [];
  stage.innerHTML = `<div class="classic-game simon-game"><div class="game-meta"><span>Level <b id="simonLevel">0</b></span><button class="text-button" data-new>Start over</button></div><div class="simon-board">${colors.map((color, i) => `<button class="simon-pad ${color}" data-simon="${i}" aria-label="${color}"></button>`).join("")}</div><p class="game-message" id="simonMessage">Watch the pattern, then repeat it.</p></div>`;
  const pads = [...stage.querySelectorAll("[data-simon]")];
  function later(fn, delay) { const id = setTimeout(fn, delay); timeouts.push(id); }
  function flash(index, length = 320) {
    const pad = pads[index]; pad.classList.add("lit");
    later(() => pad.classList.remove("lit"), length);
  }
  function playSequence() {
    accepting = false; position = 0;
    document.getElementById("simonMessage").textContent = "Watch the pattern…";
    sequence.forEach((index, i) => {
      later(() => { if (active) flash(index); }, 450 + i * 650);
    });
    later(() => {
      if (active) {
        accepting = true;
        document.getElementById("simonMessage").textContent = "Your turn!";
      }
    }, 500 + sequence.length * 650);
  }
  function nextRound() {
    sequence.push(Math.floor(Math.random() * 4));
    document.getElementById("simonLevel").textContent = sequence.length;
    playSequence();
  }
  pads.forEach((pad) => pad.addEventListener("click", () => {
    if (!accepting || !active) return;
    const pressed = Number(pad.dataset.simon);
    flash(pressed, 150);
    if (pressed !== sequence[position]) {
      active = false; accepting = false;
      document.getElementById("simonMessage").textContent = `Wrong pattern — you reached level ${sequence.length}.`;
      const again = document.createElement("button");
      again.className = "text-button"; again.textContent = "Play again"; again.addEventListener("click", () => restartGame(startSimon));
      stage.querySelector(".simon-game").append(again);
      return;
    }
    position += 1;
    if (position === sequence.length) {
      accepting = false;
      later(() => { if (active) nextRound(); }, 600);
    }
  }));
  stage.querySelector("[data-new]").addEventListener("click", () => restartGame(startSimon));
  nextRound();
  gameCleanup = () => { active = false; timeouts.forEach(clearTimeout); };
}

function startTicTacToe() {
  title.textContent = "Tic Tac Toe";
  let board = Array(9).fill(""), finished = false;
  stage.innerHTML = `<div class="classic-game ttt-game-wrap"><div class="game-actions"><button class="text-button" data-new>New game</button></div><div class="ttt-board">${board.map((_, i) => `<button data-ttt="${i}" aria-label="Cell ${i + 1}"></button>`).join("")}</div><p class="game-message" id="tttMessage">Your turn — you are X.</p></div>`;
  function result() {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a, b, c] of lines) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    return board.every(Boolean) ? "draw" : "";
  }
  function render() {
    stage.querySelectorAll("[data-ttt]").forEach((button) => {
      const value = board[Number(button.dataset.ttt)];
      button.textContent = value === "X" ? "×" : value === "O" ? "○" : "";
      button.className = value.toLowerCase();
    });
  }
  function finish() {
    const winner = result();
    if (!winner) return false;
    finished = true;
    document.getElementById("tttMessage").textContent = winner === "draw" ? "It's a draw!" : winner === "X" ? "You win!" : "Computer wins!";
    return true;
  }
  stage.querySelectorAll("[data-ttt]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.ttt);
    if (finished || board[index]) return;
    board[index] = "X"; render();
    if (finish()) return;
    const open = board.map((value, i) => value ? -1 : i).filter((i) => i >= 0);
    if (!open.length) return;
    board[open[Math.floor(Math.random() * open.length)]] = "O"; render(); finish();
  }));
  stage.querySelector("[data-new]").addEventListener("click", () => restartGame(startTicTacToe));
}
