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
  window.open(searchEngines[engineSelect.value] + encodeURIComponent(query), "_blank", "noopener,noreferrer");
});

function openGame(game) {
  gameCleanup();
  gameCleanup = () => {};
  modal.classList.add("open");
  if (game === "snake") startSnake();
  if (game === "2048") start2048();
  if (game === "mines") startMines();
  if (game === "pong") startPong();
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
