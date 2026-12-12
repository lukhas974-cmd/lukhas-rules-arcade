const modal = document.getElementById("gameModal");
const stage = document.getElementById("gameStage");
const title = document.getElementById("gameTitle");
let gameCleanup = () => {};
let selectedCategory = "all";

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

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-game]");
  if (button) openGame(button.dataset.game);
});
document.querySelector("#gameModal .close-modal").addEventListener("click", closeGame);
modal.addEventListener("click", (event) => { if (event.target === modal) closeGame(); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeGame();
  if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.getElementById("webSearchQuery").focus();
  }
});

let catalogPage = 1;
const catalogPageSize = 1023;

function filterGames(resetPage = true) {
  if (resetPage) catalogPage = 1;
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const matches = [...document.querySelectorAll(".game-card")].filter((card) => {
    const categoryMatches = selectedCategory === "all" || card.dataset.category === selectedCategory;
    const searchMatches = card.dataset.name.includes(query);
    return categoryMatches && searchMatches;
  });
  const pageCount = Math.max(1, Math.ceil(matches.length / catalogPageSize));
  catalogPage = Math.min(catalogPage, pageCount);
  document.querySelectorAll(".game-card").forEach((card) => { card.hidden = true; });
  matches.slice((catalogPage - 1) * catalogPageSize, catalogPage * catalogPageSize).forEach((card) => { card.hidden = false; });
  document.getElementById("emptyGames").hidden = matches.length > 0;
  document.getElementById("catalogPage").textContent = `Page ${catalogPage} of ${pageCount} · ${matches.length} games`;
  document.getElementById("catalogPrev").disabled = catalogPage <= 1;
  document.getElementById("catalogNext").disabled = catalogPage >= pageCount;
}

document.getElementById("catalogPrev").addEventListener("click", () => {
  catalogPage -= 1;
  filterGames(false);
  document.getElementById("games").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("catalogNext").addEventListener("click", () => {
  catalogPage += 1;
  filterGames(false);
  document.getElementById("games").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelectorAll(".category-link").forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.filter;
    document.querySelectorAll(".category-link").forEach((item) => item.classList.toggle("active", item === button));
    filterGames();
  });
});
document.getElementById("searchInput").addEventListener("input", filterGames);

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
  window.onbeforeunload = null;
  window.location.assign(searchEngines[engineSelect.value] + encodeURIComponent(query));
});

const generatedAdjectives = [
  "Neon", "Turbo", "Mystic", "Cosmic", "Wild", "Crystal", "Pixel", "Velvet",
  "Electric", "Shadow", "Nova", "Golden", "Quantum", "Cyber", "Frost", "Rocket"
];
const generatedSubjects = [
  "Dash", "Sprint", "Pop", "Blitz", "Rush", "Quest", "Bounce", "Jump",
  "Strike", "Puzzle", "Drift", "Smash", "Chase", "Blast", "Orbit", "Maze"
];
const generatedIcons = ["★", "◆", "●", "▲", "⚡", "✦", "◈", "●"];
const generatedCategories = ["arcade", "puzzle", "quick"];

const generatedFragment = document.createDocumentFragment();
for (let number = 1; number <= 1000; number += 1) {
  const adjective = generatedAdjectives[(number - 1) % generatedAdjectives.length];
  const subject = generatedSubjects[Math.floor((number - 1) / generatedAdjectives.length) % generatedSubjects.length];
  const name = `${adjective} ${subject} ${number}`;
  const category = generatedCategories[(number - 1) % generatedCategories.length];
  const icon = generatedIcons[(number - 1) % generatedIcons.length];
  const card = document.createElement("article");
  card.className = "game-card generated-card";
  card.dataset.category = "generated";
  card.dataset.name = `${name} ${category} original browser game`;
  card.dataset.variant = String(number);
  card.innerHTML = `
    <div class="card-preview fun-preview generated-preview"><div class="game-art">${icon}</div><button class="card-play" data-game="generated-${number}" aria-label="Play ${name}">▶</button></div>
    <div class="card-info"><div><h3>${name}</h3><p>Original challenge · set ${number}</p></div><span class="badge generated">${category}</span></div>
  `;
  generatedFragment.appendChild(card);
}
document.getElementById("gameGrid").appendChild(generatedFragment);
filterGames();

const gameNames = {
  snake: "Neon Snake",
  space: "Space Blaster",
  breakout: "Brick Breaker",
  pong: "Pong",
  flappy: "Flappy Flyer",
  whack: "Whack Attack",
  "2048": "2048",
  memory: "Memory Match",
  ttt: "Tic-Tac-Toe",
  reaction: "Reaction Rush",
  simon: "Simon Says",
  rps: "Rock Paper Scissors",
  turbo: "Turbo Drift",
  fruit: "Fruit Frenzy",
  bubble: "Bubble Pop",
  lava: "Lava Leap",
  maze: "Dungeon Dash",
  laser: "Laser Bounce",
  tower: "Tower Stack",
  draw: "Quick Draw",
  color: "Color Clash",
  night: "Night Watch",
  rail: "Rail Runner"
};
const gameStarts = {
  snake: startSnake,
  space: startSpace,
  breakout: startBreakout,
  pong: startPong,
  flappy: startFlappy,
  whack: startWhack,
  "2048": start2048,
  memory: startMemory,
  ttt: startTicTacToe,
  reaction: startReaction,
  simon: startSimon,
  rps: startRps,
  turbo: startTurbo,
  fruit: startFruit,
  bubble: startBubble,
  lava: startLava,
  maze: startMaze,
  laser: startLaser,
  tower: startTower,
  draw: startQuickDraw,
  color: startColorClash,
  night: startNightWatch,
  rail: startRailRunner
};

function startGenerated(number) {
  const adjectives = ["NEON", "COSMIC", "PIXEL", "TURBO", "FROST", "NOVA"];
  const theme = adjectives[(number - 1) % adjectives.length];
  const gridSize = 3 + (number % 3);
  const seconds = 20 + (number % 11);
  let score = 0, timeLeft = seconds, active = true, targetIndex = randomInt(0, gridSize * gridSize - 1);
  const shell = gameShell(`
    ${scoreLine(`${theme} SCORE`, 0)}
    <div class="generated-clock">${timeLeft}s</div>
    <div class="generated-target-board" style="grid-template-columns:repeat(${gridSize},1fr)">
      ${Array.from({ length: gridSize * gridSize }, (_, index) => `<button class="generated-target" data-target="${index}" aria-label="Target ${index + 1}"></button>`).join("")}
    </div>
  `, `Challenge ${number}: hit the glowing target, then chase the next one.`);
  const targets = [...shell.querySelectorAll(".generated-target")];
  const renderTarget = () => {
    targets.forEach((target, index) => target.classList.toggle("active", index === targetIndex));
  };
  targets.forEach((target, index) => target.addEventListener("click", () => {
    if (!active || index !== targetIndex) {
      if (active) gameMessage("Miss — keep chasing the glow.");
      return;
    }
    score += 10;
    setScore(score);
    targetIndex = randomInt(0, targets.length - 1);
    renderTarget();
  }));
  renderTarget();
  const timer = setInterval(() => {
    timeLeft -= 1;
    shell.querySelector(".generated-clock").textContent = `${timeLeft}s`;
    if (timeLeft <= 0) {
      active = false;
      clearInterval(timer);
      gameMessage(`Time! ${score} points in challenge ${number}.`);
    }
  }, 1000);
  gameCleanup = () => { active = false; clearInterval(timer); };
}

function openGame(game) {
  gameCleanup();
  gameCleanup = () => {};
  modal.classList.add("open");
  if (game.startsWith("generated-")) {
    const number = Number(game.slice("generated-".length));
    const card = document.querySelector(`[data-variant="${number}"]`);
    title.textContent = card?.querySelector("h3")?.textContent || `Original Challenge ${number}`;
    startGenerated(number);
  } else {
    title.textContent = gameNames[game] || "Arcade Game";
    gameStarts[game]?.();
  }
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

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gameShell(content, hint = "") {
  stage.innerHTML = `<div class="arcade-game">${content}${hint ? `<p class="game-hint">${hint}</p>` : ""}<p class="game-message" aria-live="polite"></p></div>`;
  return stage.querySelector(".arcade-game");
}

function gameMessage(text) {
  const message = stage.querySelector(".game-message");
  if (message) message.textContent = text;
}

function scoreLine(label, value = 0) {
  return `<div class="game-meta"><span>${label}</span><b>${value}</b></div>`;
}

function canvasShell(width, height, hint) {
  const shell = gameShell(`${scoreLine("SCORE", 0)}<canvas class="arcade-canvas" width="${width}" height="${height}" aria-label="Game area"></canvas><div class="game-actions"><button class="text-button" data-restart>Restart</button></div>`, hint);
  return { shell, canvas: shell.querySelector("canvas"), context: shell.querySelector("canvas").getContext("2d") };
}

function setRestart(start) {
  const button = stage.querySelector("[data-restart]");
  if (button) button.addEventListener("click", () => restartGame(start));
}

function setScore(value) {
  const score = stage.querySelector(".game-meta b");
  if (score) score.textContent = value;
}

function startSnake() {
  const { canvas, context: ctx } = canvasShell(360, 360, "Use arrow keys or WASD. On mobile, use the arrows.");
  let snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
  let direction = { x: 1, y: 0 }, nextDirection = direction, score = 0, ended = false;
  const cell = 18, grid = 20;
  const food = { x: randomInt(1, grid - 2), y: randomInt(1, grid - 2) };
  const setDirection = (x, y) => {
    if (x !== -direction.x || y !== -direction.y) nextDirection = { x, y };
  };
  const onKey = (event) => {
    const directions = {
      ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0]
    };
    if (directions[event.key]) {
      event.preventDefault();
      setDirection(...directions[event.key]);
    }
  };
  const controls = document.createElement("div");
  controls.className = "game-controls";
  controls.innerHTML = `<button data-dir="up" aria-label="Up">↑</button><button data-dir="left" aria-label="Left">←</button><button data-dir="down" aria-label="Down">↓</button><button data-dir="right" aria-label="Right">→</button>`;
  canvas.after(controls);
  controls.querySelectorAll("[data-dir]").forEach((button) => button.addEventListener("click", () => {
    const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    setDirection(...dirs[button.dataset.dir]);
  }));
  function draw() {
    ctx.fillStyle = "#090c10";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ff5dca";
    ctx.beginPath();
    ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    snake.forEach((part, index) => {
      ctx.fillStyle = index ? "#46cdb5" : "#a7ff83";
      ctx.fillRect(part.x * cell + 2, part.y * cell + 2, cell - 4, cell - 4);
    });
  }
  function tick() {
    if (ended) return;
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    if (head.x < 0 || head.x >= grid || head.y < 0 || head.y >= grid || snake.some((part) => part.x === head.x && part.y === head.y)) {
      ended = true;
      gameMessage(`Game over — ${score} snacks. Hit restart to play again.`);
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      setScore(score);
      do { food.x = randomInt(0, grid - 1); food.y = randomInt(0, grid - 1); }
      while (snake.some((part) => part.x === food.x && part.y === food.y));
    } else snake.pop();
    draw();
  }
  draw();
  const timer = setInterval(tick, 115);
  document.addEventListener("keydown", onKey);
  setRestart(startSnake);
  gameCleanup = () => { clearInterval(timer); document.removeEventListener("keydown", onKey); };
}

function startSpace() {
  const { canvas, context: ctx } = canvasShell(360, 360, "Move with ← → or A/D. Hold Space to fire. On mobile, use the controls.");
  let ship = 180, score = 0, lives = 3, bullets = [], rocks = [], active = true;
  const keys = new Set();
  const onDown = (event) => { keys.add(event.key); if ([" ", "ArrowLeft", "ArrowRight"].includes(event.key)) event.preventDefault(); };
  const onUp = (event) => keys.delete(event.key);
  function draw() {
    ctx.fillStyle = "#080b13"; ctx.fillRect(0, 0, 360, 360);
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = i % 3 ? "#69758f" : "#a6f1ff";
      ctx.fillRect((i * 97 + score * 3) % 360, (i * 61 + Date.now() / 30) % 360, 2, 2);
    }
    ctx.fillStyle = "#66f2ff";
    ctx.beginPath(); ctx.moveTo(ship, 333); ctx.lineTo(ship - 13, 356); ctx.lineTo(ship + 13, 356); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a7ff83"; bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y, 4, 12));
    rocks.forEach((r) => { ctx.fillStyle = "#ff5dca"; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill(); });
  }
  function tick() {
    if (!active) return;
    if (keys.has("ArrowLeft") || keys.has("a")) ship = Math.max(16, ship - 5);
    if (keys.has("ArrowRight") || keys.has("d")) ship = Math.min(344, ship + 5);
    if (keys.has(" ") && frame % 8 === 0) bullets.push({ x: ship, y: 328 });
    bullets.forEach((b) => { b.y -= 7; });
    bullets = bullets.filter((b) => b.y > 0);
    rocks.forEach((r) => { r.y += r.speed; });
    if (frame % 23 === 0) rocks.push({ x: randomInt(18, 342), y: -10, r: randomInt(9, 17), speed: 1.5 + Math.random() * 1.5 });
    bullets.forEach((b) => {
      const hit = rocks.findIndex((r) => Math.hypot(b.x - r.x, b.y - r.y) < r.r + 4);
      if (hit >= 0) { rocks.splice(hit, 1); b.y = -10; score += 10; setScore(score); }
    });
    const hit = rocks.findIndex((r) => r.y > 320 && Math.abs(r.x - ship) < r.r + 10);
    if (hit >= 0) { rocks.splice(hit, 1); lives -= 1; gameMessage(`Lives: ${lives}`); }
    rocks = rocks.filter((r) => {
      if (r.y > 370) { lives -= 1; return false; }
      return true;
    });
    if (lives <= 0) { active = false; gameMessage(`Ship destroyed — ${score} points. Restart for another run.`); }
    draw(); frame += 1;
  }
  let frame = 0;
  const controls = document.createElement("div");
  controls.className = "game-controls";
  controls.innerHTML = `<button data-key="ArrowLeft" aria-label="Move left">←</button><button data-key=" " aria-label="Fire">●</button><button data-key="ArrowRight" aria-label="Move right">→</button>`;
  canvas.after(controls);
  controls.querySelectorAll("[data-key]").forEach((button) => {
    button.addEventListener("pointerdown", (event) => { event.preventDefault(); keys.add(button.dataset.key); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((name) => button.addEventListener(name, () => keys.delete(button.dataset.key)));
  });
  draw();
  const timer = setInterval(tick, 30);
  document.addEventListener("keydown", onDown);
  document.addEventListener("keyup", onUp);
  setRestart(startSpace);
  gameCleanup = () => { active = false; clearInterval(timer); document.removeEventListener("keydown", onDown); document.removeEventListener("keyup", onUp); };
}

function startBreakout() {
  const { canvas, context: ctx } = canvasShell(360, 320, "Move your mouse or use ← → to aim the paddle.");
  let paddle = 150, ball = { x: 180, y: 270, vx: 3, vy: -3 }, score = 0, lives = 3, active = true;
  const rows = 4, cols = 8, bricks = Array.from({ length: rows * cols }, (_, i) => ({ x: 8 + (i % cols) * 43, y: 35 + Math.floor(i / cols) * 22, alive: true }));
  const onMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    paddle = Math.max(0, Math.min(300, (event.clientX - rect.left) * canvas.width / rect.width - 30));
  };
  const onKey = (event) => {
    if (event.key === "ArrowLeft") { paddle = Math.max(0, paddle - 22); event.preventDefault(); }
    if (event.key === "ArrowRight") { paddle = Math.min(300, paddle + 22); event.preventDefault(); }
  };
  canvas.addEventListener("pointermove", onMove);
  function draw() {
    ctx.fillStyle = "#090c10"; ctx.fillRect(0, 0, 360, 320);
    bricks.forEach((brick, i) => {
      if (!brick.alive) return;
      ctx.fillStyle = ["#66f2ff", "#9e7cff", "#ff5dca", "#a7ff83"][Math.floor(i / cols)];
      ctx.fillRect(brick.x, brick.y, 38, 14);
    });
    ctx.fillStyle = "#fff"; ctx.fillRect(paddle, 292, 60, 9);
    ctx.beginPath(); ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2); ctx.fill();
  }
  function tick() {
    if (!active) return;
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.x < 7 || ball.x > 353) ball.vx *= -1;
    if (ball.y < 7) ball.vy *= -1;
    if (ball.y > 282 && ball.y < 304 && ball.x > paddle - 5 && ball.x < paddle + 65) {
      ball.vy = -Math.abs(ball.vy);
      ball.vx = (ball.x - (paddle + 30)) / 9;
    }
    const brick = bricks.find((item) => item.alive && ball.x >= item.x && ball.x <= item.x + 38 && ball.y >= item.y && ball.y <= item.y + 14);
    if (brick) { brick.alive = false; ball.vy *= -1; score += 10; setScore(score); }
    if (ball.y > 326) {
      lives -= 1;
      gameMessage(`Lives: ${lives}`);
      ball = { x: 180, y: 270, vx: 3, vy: -3 };
      if (lives <= 0) { active = false; gameMessage(`Game over — ${score} points.`); }
    }
    if (bricks.every((item) => !item.alive)) { active = false; gameMessage(`Wall cleared! Final score: ${score}.`); }
    draw();
  }
  const timer = setInterval(tick, 16);
  document.addEventListener("keydown", onKey);
  setRestart(startBreakout);
  gameCleanup = () => { active = false; clearInterval(timer); canvas.removeEventListener("pointermove", onMove); document.removeEventListener("keydown", onKey); };
}

function startPong() {
  const { canvas, context: ctx } = canvasShell(360, 260, "Move your paddle with ↑ ↓ or your mouse. First to five wins.");
  let player = 105, cpu = 105, ball = { x: 180, y: 130, vx: 3.2, vy: 1.7 }, score = 0, opponent = 0, active = true;
  const onKey = (event) => {
    if (event.key === "ArrowUp") { player = Math.max(0, player - 22); event.preventDefault(); }
    if (event.key === "ArrowDown") { player = Math.min(210, player + 22); event.preventDefault(); }
  };
  const onMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    player = Math.max(0, Math.min(210, (event.clientY - rect.top) * 260 / rect.height - 25));
  };
  function draw() {
    ctx.fillStyle = "#090c10"; ctx.fillRect(0, 0, 360, 260);
    ctx.setLineDash([6, 8]); ctx.strokeStyle = "#313a49"; ctx.beginPath(); ctx.moveTo(180, 0); ctx.lineTo(180, 260); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#66f2ff"; ctx.fillRect(12, player, 8, 50);
    ctx.fillStyle = "#ff5dca"; ctx.fillRect(340, cpu, 8, 50);
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.font = "700 20px sans-serif"; ctx.fillText(score, 145, 28); ctx.fillText(opponent, 205, 28);
  }
  function tick() {
    if (!active) return;
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.y < 7 || ball.y > 253) ball.vy *= -1;
    cpu += (ball.y - 25 - cpu) * .075;
    if (ball.x < 29 && ball.y > player - 6 && ball.y < player + 56) { ball.vx = Math.abs(ball.vx) * 1.04; ball.vy += (ball.y - player - 25) * .08; }
    if (ball.x > 331 && ball.y > cpu - 6 && ball.y < cpu + 56) { ball.vx = -Math.abs(ball.vx) * 1.03; ball.vy += (ball.y - cpu - 25) * .06; }
    if (ball.x < 0 || ball.x > 360) {
      if (ball.x > 360) score += 1; else opponent += 1;
      setScore(`${score} - ${opponent}`);
      if (score === 5 || opponent === 5) { active = false; gameMessage(score === 5 ? "You win! Hit restart for a rematch." : "CPU wins! Hit restart to try again."); }
      ball = { x: 180, y: 130, vx: score > opponent ? 3 : -3, vy: 2 };
    }
    draw();
  }
  canvas.addEventListener("pointermove", onMove);
  const timer = setInterval(tick, 16);
  document.addEventListener("keydown", onKey);
  setRestart(startPong);
  gameCleanup = () => { active = false; clearInterval(timer); canvas.removeEventListener("pointermove", onMove); document.removeEventListener("keydown", onKey); };
}

function startFlappy() {
  const { canvas, context: ctx } = canvasShell(360, 420, "Tap, click, or press Space to flap through the pipes.");
  let birdY = 205, velocity = 0, pipes = [], score = 0, active = true, started = false, frame = 0;
  function flap(event) { if (event) event.preventDefault(); if (!active) return; started = true; velocity = -5.8; }
  function onKey(event) { if (event.key === " ") flap(event); }
  function draw() {
    ctx.fillStyle = "#101b33"; ctx.fillRect(0, 0, 360, 420);
    ctx.fillStyle = "#17284a";
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(i * 83 + 20, 60 + (i % 3) * 37, 2, 0, Math.PI * 2); ctx.fill(); }
    pipes.forEach((pipe) => {
      ctx.fillStyle = "#a7ff83";
      ctx.fillRect(pipe.x, 0, 48, pipe.gapY);
      ctx.fillRect(pipe.x, pipe.gapY + 118, 48, 420);
    });
    ctx.font = "28px sans-serif"; ctx.fillText("🐤", 67, birdY + 10);
    ctx.fillStyle = "#fff"; ctx.font = "700 25px sans-serif"; ctx.fillText(String(score), 174, 42);
  }
  function tick() {
    if (!active) return;
    if (started) {
      velocity += .28; birdY += velocity;
      if (frame % 95 === 0) pipes.push({ x: 370, gapY: randomInt(85, 235), passed: false });
      pipes.forEach((pipe) => {
        pipe.x -= 2.4;
        if (!pipe.passed && pipe.x + 48 < 67) { pipe.passed = true; score += 1; setScore(score); }
        if (pipe.x < 89 && pipe.x + 48 > 55 && (birdY - 12 < pipe.gapY || birdY + 7 > pipe.gapY + 118)) active = false;
      });
      pipes = pipes.filter((pipe) => pipe.x > -55);
      if (birdY < 0 || birdY > 420) active = false;
      if (!active) gameMessage(`Flight over — ${score} pipes. Tap restart to fly again.`);
    }
    frame += 1; draw();
  }
  canvas.addEventListener("pointerdown", flap);
  document.addEventListener("keydown", onKey);
  const timer = setInterval(tick, 20);
  setRestart(startFlappy);
  gameCleanup = () => { active = false; clearInterval(timer); canvas.removeEventListener("pointerdown", flap); document.removeEventListener("keydown", onKey); };
}

function startWhack() {
  let score = 0, seconds = 30, target = -1;
  const shell = gameShell(`${scoreLine("SCORE", 0)}<div class="whack-board">${Array.from({ length: 9 }, (_, i) => `<button data-hole="${i}" aria-label="Hole ${i + 1}"></button>`).join("")}</div><p class="game-clock">30</p><div class="game-actions"><button class="text-button" data-restart>Restart</button></div>`, "Tap the glowing target before it moves.");
  const holes = [...shell.querySelectorAll("[data-hole]")];
  const chooseTarget = () => {
    target = randomInt(0, 8);
    holes.forEach((hole, index) => hole.classList.toggle("target", index === target));
  };
  holes.forEach((hole, index) => hole.addEventListener("click", () => {
    if (seconds <= 0 || index !== target) return;
    score += 1; setScore(score); chooseTarget();
  }));
  chooseTarget();
  const moveTimer = setInterval(chooseTarget, 850);
  const clock = setInterval(() => {
    seconds -= 1;
    shell.querySelector(".game-clock").textContent = seconds;
    if (seconds === 0) { clearInterval(moveTimer); clearInterval(clock); gameMessage(`Time! You bonked ${score}.`); }
  }, 1000);
  setRestart(startWhack);
  gameCleanup = () => { clearInterval(moveTimer); clearInterval(clock); };
}

function start2048() {
  let board = Array(16).fill(0), score = 0, active = true, touchStart = null;
  const bestKey = "lukhasArcade2048Best";
  const best = Number(localStorage.getItem(bestKey) || 0);
  const shell = gameShell(`${scoreLine(`SCORE · BEST ${best}`, 0)}<div class="tile-board" tabindex="0" aria-label="2048 game board"></div><div class="game-actions"><button class="text-button" data-restart>New game</button></div>`, "Use arrow keys or swipe to slide the tiles.");
  const boardEl = shell.querySelector(".tile-board");
  function addTile() {
    const empty = board.map((value, index) => value === 0 ? index : -1).filter((index) => index >= 0);
    if (empty.length) board[empty[randomInt(0, empty.length - 1)]] = Math.random() < .9 ? 2 : 4;
  }
  function render() {
    boardEl.innerHTML = board.map((value, index) => `<button data-cell="${index}" data-value="${value}" aria-label="${value || "empty"}">${value || ""}</button>`).join("");
    setScore(score);
  }
  function slide(direction) {
    if (!active) return;
    const old = board.join(",");
    for (let line = 0; line < 4; line++) {
      const indexes = Array.from({ length: 4 }, (_, i) => direction === "left" ? line * 4 + i : direction === "right" ? line * 4 + (3 - i) : direction === "up" ? i * 4 + line : (3 - i) * 4 + line);
      const values = indexes.map((index) => board[index]).filter(Boolean);
      for (let i = 0; i < values.length - 1; i++) {
        if (values[i] === values[i + 1]) { values[i] *= 2; score += values[i]; values.splice(i + 1, 1); }
      }
      while (values.length < 4) values.push(0);
      indexes.forEach((index, i) => { board[index] = values[i]; });
    }
    if (old !== board.join(",")) addTile();
    render();
    const full = board.every(Boolean);
    const movesRemain = board.some((value, index) =>
      (index % 4 < 3 && value === board[index + 1]) ||
      (index < 12 && value === board[index + 4])
    );
    if (full && !movesRemain) { active = false; gameMessage(`No moves left — final score ${score}.`); }
    const currentBest = Math.max(best, score);
    localStorage.setItem(bestKey, String(currentBest));
  }
  const onKey = (event) => {
    const moves = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
    if (moves[event.key] && modal.classList.contains("open")) { event.preventDefault(); slide(moves[event.key]); }
  };
  const onTouchStart = (event) => { touchStart = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }; };
  const onTouchEnd = (event) => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 25) slide(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    touchStart = null;
  };
  boardEl.addEventListener("touchstart", onTouchStart, { passive: true });
  boardEl.addEventListener("touchend", onTouchEnd, { passive: true });
  document.addEventListener("keydown", onKey);
  addTile(); addTile(); render();
  setRestart(start2048);
  gameCleanup = () => { document.removeEventListener("keydown", onKey); };
}

function startMemory() {
  const symbols = ["🦊", "🐸", "🐙", "🦄", "🍕", "🍩", "🚀", "🌈"];
  const cards = [...symbols, ...symbols].sort(() => Math.random() - .5);
  let first = null, locked = false, matches = 0, moves = 0;
  const shell = gameShell(`<div class="game-meta"><span>MOVES</span><b class="memory-moves">0</b></div><div class="memory-board">${cards.map((symbol, i) => `<button data-card="${i}" data-symbol="${symbol}" aria-label="Hidden card">?</button>`).join("")}</div><div class="game-actions"><button class="text-button" data-restart>Shuffle cards</button></div>`, "Find all eight pairs.");
  let hideTimer;
  shell.querySelectorAll("[data-card]").forEach((card) => card.addEventListener("click", () => {
    if (locked || card.classList.contains("matched") || card === first) return;
    card.textContent = card.dataset.symbol;
    card.classList.add("revealed");
    card.setAttribute("aria-label", card.dataset.symbol);
    if (!first) { first = card; return; }
    moves += 1; shell.querySelector(".memory-moves").textContent = moves;
    if (first.dataset.symbol === card.dataset.symbol) {
      first.classList.add("matched"); card.classList.add("matched");
      first = null; matches += 1;
      if (matches === 8) gameMessage(`Nice! All pairs in ${moves} moves.`);
    } else {
      locked = true;
      hideTimer = setTimeout(() => {
        [first, card].forEach((item) => { item.textContent = "?"; item.classList.remove("revealed"); item.setAttribute("aria-label", "Hidden card"); });
        first = null; locked = false;
      }, 750);
    }
  }));
  setRestart(startMemory);
  gameCleanup = () => clearTimeout(hideTimer);
}

function startTicTacToe() {
  let board = Array(9).fill(""), active = true, botTimer;
  const shell = gameShell(`<p class="game-message" aria-live="polite">Your move — you are X.</p><div class="ttt-board">${board.map((_, i) => `<button data-cell="${i}" aria-label="Square ${i + 1}"></button>`).join("")}</div><div class="game-actions"><button class="text-button" data-restart>New round</button></div>`, "Pick a square. The bot plays O.");
  const cells = [...shell.querySelectorAll("[data-cell]")];
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner = (state) => wins.map((line) => line.map((i) => state[i])).find((line) => line[0] && line.every((value) => value === line[0]))?.[0] || "";
  const finish = (result) => {
    active = false;
    gameMessage(result === "X" ? "You win! Nice one." : result === "O" ? "The bot wins this round." : "A draw. Run it back?");
  };
  const render = () => cells.forEach((cell, index) => { cell.textContent = board[index]; cell.classList.toggle("o", board[index] === "O"); });
  const minimax = (turn, depth) => {
    const result = winner(board);
    if (result === "O") return 10 - depth;
    if (result === "X") return depth - 10;
    if (board.every(Boolean)) return 0;
    const values = [];
    board.forEach((value, index) => {
      if (value) return;
      board[index] = turn;
      values.push(minimax(turn === "O" ? "X" : "O", depth + 1));
      board[index] = "";
    });
    return turn === "O" ? Math.max(...values) : Math.min(...values);
  };
  const botMove = () => {
    let best = -Infinity, choice = -1;
    board.forEach((value, index) => {
      if (value) return;
      board[index] = "O";
      const valueScore = minimax("X", 0);
      board[index] = "";
      if (valueScore > best) { best = valueScore; choice = index; }
    });
    if (choice >= 0) board[choice] = "O";
    render();
    const result = winner(board);
    if (result || board.every(Boolean)) finish(result);
    else gameMessage("Your move — you are X.");
  };
  cells.forEach((cell, index) => cell.addEventListener("click", () => {
    if (!active || board[index]) return;
    board[index] = "X"; render();
    const result = winner(board);
    if (result || board.every(Boolean)) { finish(result); return; }
    gameMessage("Bot is thinking…");
    botTimer = setTimeout(botMove, 300);
  }));
  setRestart(startTicTacToe);
  gameCleanup = () => clearTimeout(botTimer);
}

function startReaction() {
  let round = 0, total = 0, state = "waiting", timer, startedAt;
  const shell = gameShell(`<div class="reaction-stats">ROUND <b>1</b> / 5 <span>AVERAGE <strong>—</strong></span></div><button class="reaction-button">Tap to start</button><div class="game-actions"><button class="text-button" data-restart>Start over</button></div>`, "Wait for green, then tap. Five tries.");
  const button = shell.querySelector(".reaction-button");
  const updateStats = () => {
    shell.querySelector(".reaction-stats b").textContent = Math.min(round + 1, 5);
    shell.querySelector(".reaction-stats strong").textContent = round ? `${Math.round(total / round)} ms` : "—";
  };
  button.addEventListener("click", () => {
    if (state === "waiting") {
      state = "ready-soon";
      button.textContent = "Wait for green…";
      button.classList.remove("ready");
      timer = setTimeout(() => {
        state = "ready";
        startedAt = performance.now();
        button.textContent = "TAP!";
        button.classList.add("ready");
        timer = setTimeout(() => {
          if (state === "ready") { state = "missed"; button.textContent = "Too slow! Tap to try again"; button.classList.remove("ready"); }
        }, 1800);
      }, randomInt(1200, 3200));
    } else if (state === "ready-soon") {
      clearTimeout(timer);
      state = "waiting";
      button.textContent = "Too soon! Tap to try again";
      button.classList.remove("ready");
    } else if (state === "ready") {
      clearTimeout(timer);
      total += performance.now() - startedAt;
      round += 1;
      state = round >= 5 ? "done" : "waiting";
      updateStats();
      button.classList.remove("ready");
      button.textContent = round >= 5 ? `Done! Average ${Math.round(total / round)} ms` : "Tap for next round";
    } else if (state === "missed") {
      state = "waiting";
      button.textContent = "Tap to try again";
    }
  });
  setRestart(startReaction);
  gameCleanup = () => clearTimeout(timer);
}

function startSimon() {
  const colors = ["green", "red", "yellow", "blue"];
  let sequence = [], position = 0, locked = true, timers = [];
  const shell = gameShell(`<div class="simon-board">${colors.map((color, i) => `<button class="simon-pad ${color}" data-pad="${i}" aria-label="${color}"></button>`).join("")}</div><div class="game-actions"><button class="text-button" data-restart>Start over</button></div>`, "Watch the pattern, then repeat it.");
  const pads = [...shell.querySelectorAll("[data-pad]")];
  const schedule = (fn, delay) => { const timer = setTimeout(fn, delay); timers.push(timer); };
  const flash = (index) => {
    pads[index].classList.add("lit");
    schedule(() => pads[index].classList.remove("lit"), 260);
  };
  const playSequence = () => {
    locked = true; position = 0;
    gameMessage(`Watch — round ${sequence.length}.`);
    sequence.forEach((index, step) => schedule(() => flash(index), step * 520 + 250));
    schedule(() => { locked = false; gameMessage("Your turn."); }, sequence.length * 520 + 300);
  };
  const nextRound = () => { sequence.push(randomInt(0, 3)); playSequence(); };
  pads.forEach((pad) => pad.addEventListener("click", () => {
    if (locked) return;
    const index = Number(pad.dataset.pad);
    flash(index);
    if (sequence[position] !== index) {
      locked = true; gameMessage(`Oops! You reached round ${sequence.length}. Hit start over to play again.`); return;
    }
    position += 1;
    if (position === sequence.length) schedule(nextRound, 500);
  }));
  const restart = shell.querySelector("[data-restart]");
  restart.textContent = "Begin";
  restart.addEventListener("click", () => { sequence = []; timers.forEach(clearTimeout); timers = []; nextRound(); });
  gameCleanup = () => timers.forEach(clearTimeout);
}

function startRps() {
  let player = 0, cpu = 0, rounds = 0;
  const options = ["Rock", "Paper", "Scissors"];
  const shell = gameShell(`<div class="rps-score"><span>You <b class="player-score">0</b></span><i>VS</i><span>Bot <b class="cpu-score">0</b></span></div><div class="rps-choices">${options.map((choice) => `<button data-choice="${choice}">${choice === "Rock" ? "✊" : choice === "Paper" ? "✋" : "✌️"}<small>${choice}</small></button>`).join("")}</div><div class="game-actions"><button class="text-button" data-restart>Reset match</button></div>`, "First to three wins.");
  shell.querySelectorAll("[data-choice]").forEach((button) => button.addEventListener("click", () => {
    if (player >= 3 || cpu >= 3) return;
    const mine = button.dataset.choice, theirs = options[randomInt(0, 2)];
    rounds += 1;
    const wins = (mine === "Rock" && theirs === "Scissors") || (mine === "Paper" && theirs === "Rock") || (mine === "Scissors" && theirs === "Paper");
    if (mine !== theirs) wins ? player++ : cpu++;
    shell.querySelector(".player-score").textContent = player;
    shell.querySelector(".cpu-score").textContent = cpu;
    gameMessage(mine === theirs ? `${mine} vs ${theirs} — tie!` : `${mine} vs ${theirs} — ${wins ? "you win this round!" : "bot wins this round."}`);
    if (player === 3 || cpu === 3) gameMessage(player === 3 ? `You won the match in ${rounds} rounds!` : `Bot won this time — rematch?`);
  }));
  setRestart(startRps);
}

function startTurbo() {
  const { canvas, context: ctx } = canvasShell(360, 420, "Dodge traffic with ← → or the on-screen arrows.");
  const lanes = [110, 180, 250];
  let lane = 1, cars = [], score = 0, active = true, frame = 0;
  const key = (event) => {
    if (event.key === "ArrowLeft" || event.key === "a") { lane = Math.max(0, lane - 1); event.preventDefault(); }
    if (event.key === "ArrowRight" || event.key === "d") { lane = Math.min(2, lane + 1); event.preventDefault(); }
  };
  const controls = document.createElement("div");
  controls.className = "game-controls";
  controls.innerHTML = `<button data-lane="-1" aria-label="Steer left">←</button><button data-lane="1" aria-label="Steer right">→</button>`;
  canvas.after(controls);
  controls.querySelectorAll("[data-lane]").forEach((button) => button.addEventListener("click", () => {
    lane = Math.max(0, Math.min(2, lane + Number(button.dataset.lane)));
  }));
  function draw() {
    ctx.fillStyle = "#182027"; ctx.fillRect(0, 0, 360, 420);
    ctx.fillStyle = "#252e36"; ctx.fillRect(70, 0, 220, 420);
    ctx.setLineDash([18, 18]); ctx.strokeStyle = "#c9ced0"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(143, 0); ctx.lineTo(143, 420); ctx.moveTo(217, 0); ctx.lineTo(217, 420); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#42def0"; ctx.fillRect(lanes[lane] - 20, 340, 40, 58);
    ctx.fillStyle = "#ff637d";
    cars.forEach((car) => ctx.fillRect(lanes[car.lane] - 19, car.y, 38, 55));
  }
  function tick() {
    if (!active) return;
    frame += 1;
    if (frame % 33 === 0) cars.push({ lane: randomInt(0, 2), y: -60 });
    cars.forEach((car) => { car.y += 5; });
    const crash = cars.some((car) => car.lane === lane && car.y + 55 > 340 && car.y < 398);
    if (crash) { active = false; gameMessage(`Crash! You scored ${score}. Hit restart to race again.`); }
    cars = cars.filter((car) => {
      if (car.y >= 420) { score += 1; setScore(score); return false; }
      return true;
    });
    draw();
  }
  draw();
  const timer = setInterval(tick, 30);
  document.addEventListener("keydown", key);
  setRestart(startTurbo);
  gameCleanup = () => { active = false; clearInterval(timer); document.removeEventListener("keydown", key); };
}

function startFruit() {
  const { canvas, context: ctx } = canvasShell(360, 360, "Click or drag through fruit. Watch out for bombs!");
  let items = [], score = 0, active = true, frame = 0, seconds = 30;
  const palette = ["#ff637d", "#ffd166", "#9dff83", "#66f2ff", "#be8cff"];
  const pointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    for (let i = items.length - 1; i >= 0; i--) {
      if (Math.hypot(items[i].x - x, items[i].y - y) < items[i].r + 10) {
        if (items[i].bomb) { active = false; gameMessage(`Boom! Final score: ${score}.`); }
        else { score += 1; setScore(score); }
        items.splice(i, 1);
        break;
      }
    }
  };
  function draw() {
    ctx.fillStyle = "#101923"; ctx.fillRect(0, 0, 360, 360);
    items.forEach((item) => {
      ctx.fillStyle = item.bomb ? "#292532" : item.color;
      ctx.beginPath(); ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(item.x - 5, item.y - 5, 3, 0, Math.PI * 2); ctx.fill();
      if (item.bomb) { ctx.fillStyle = "white"; ctx.font = "bold 18px sans-serif"; ctx.fillText("!", item.x - 3, item.y + 6); }
    });
  }
  function tick() {
    if (!active) return;
    frame += 1;
    if (frame % 27 === 0) items.push({ x: randomInt(24, 336), y: 370, vy: -randomInt(5, 9), r: randomInt(14, 21), color: palette[randomInt(0, palette.length - 1)], bomb: Math.random() < .12 });
    items.forEach((item) => { item.y += item.vy; item.vy += .19; });
    items = items.filter((item) => item.y < 390);
    if (frame % 60 === 0) { seconds -= 1; if (seconds <= 0) { active = false; gameMessage(`Time! You sliced ${score} fruit.`); } }
    draw();
  }
  canvas.addEventListener("pointerdown", pointer);
  canvas.addEventListener("pointermove", (event) => { if (event.buttons) pointer(event); });
  const timer = setInterval(tick, 16);
  setRestart(startFruit);
  gameCleanup = () => { active = false; clearInterval(timer); canvas.removeEventListener("pointerdown", pointer); };
}

function startBubble() {
  const { canvas, context: ctx } = canvasShell(360, 360, "Pop bubbles with your mouse or a tap before time runs out.");
  let bubbles = [], score = 0, seconds = 30, frame = 0, active = true;
  const pop = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    const index = bubbles.findIndex((bubble) => Math.hypot(bubble.x - x, bubble.y - y) < bubble.r);
    if (index >= 0) { bubbles.splice(index, 1); score += 1; setScore(score); }
  };
  function draw() {
    ctx.fillStyle = "#101827"; ctx.fillRect(0, 0, 360, 360);
    bubbles.forEach((bubble) => {
      ctx.beginPath(); ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
      ctx.fillStyle = bubble.color; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(bubble.x - bubble.r / 3, bubble.y - bubble.r / 3, bubble.r / 5, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fill();
    });
  }
  function tick() {
    if (!active) return;
    frame += 1;
    if (frame % 18 === 0) bubbles.push({ x: randomInt(24, 336), y: 380, r: randomInt(13, 30), vy: 1 + Math.random() * 2, color: `hsla(${randomInt(170, 320)}, 90%, 65%, .35)` });
    bubbles.forEach((bubble) => { bubble.y -= bubble.vy; });
    bubbles = bubbles.filter((bubble) => bubble.y + bubble.r > 0);
    if (frame % 60 === 0) { seconds -= 1; if (seconds <= 0) { active = false; gameMessage(`Pop! Final score: ${score}.`); } }
    draw();
  }
  canvas.addEventListener("pointerdown", pop);
  const timer = setInterval(tick, 16);
  setRestart(startBubble);
  gameCleanup = () => { active = false; clearInterval(timer); canvas.removeEventListener("pointerdown", pop); };
}

function startLava() {
  const { canvas, context: ctx } = canvasShell(360, 300, "Press Space, ↑, or tap to jump over the lava rocks.");
  let playerY = 218, velocity = 0, obstacles = [], score = 0, active = true, frame = 0;
  const jump = (event) => {
    if (event) event.preventDefault();
    if (playerY >= 217) velocity = -8.4;
  };
  const key = (event) => { if (event.key === " " || event.key === "ArrowUp") jump(event); };
  function draw() {
    ctx.fillStyle = "#171322"; ctx.fillRect(0, 0, 360, 300);
    ctx.fillStyle = "#ff6d43"; ctx.fillRect(0, 250, 360, 50);
    ctx.fillStyle = "#ffbd64"; obstacles.forEach((obstacle) => { ctx.beginPath(); ctx.moveTo(obstacle.x, 250); ctx.lineTo(obstacle.x + 14, 221); ctx.lineTo(obstacle.x + 29, 250); ctx.fill(); });
    ctx.fillStyle = "#66f2ff"; ctx.fillRect(66, playerY, 28, 32);
  }
  function tick() {
    if (!active) return;
    frame += 1;
    velocity += .38; playerY = Math.min(218, playerY + velocity);
    if (playerY === 218) velocity = 0;
    if (frame % 68 === 0) obstacles.push({ x: 370, passed: false });
    obstacles.forEach((obstacle) => { obstacle.x -= 4; });
    if (obstacles.some((obstacle) => obstacle.x < 94 && obstacle.x + 29 > 66 && playerY > 190)) {
      active = false; gameMessage(`Ouch! You cleared ${score} rocks.`);
    }
    obstacles = obstacles.filter((obstacle) => {
      if (obstacle.x < 55 && !obstacle.passed) { obstacle.passed = true; score += 1; setScore(score); }
      return obstacle.x > -35;
    });
    draw();
  }
  canvas.addEventListener("pointerdown", jump);
  document.addEventListener("keydown", key);
  const timer = setInterval(tick, 20);
  setRestart(startLava);
  gameCleanup = () => { active = false; clearInterval(timer); canvas.removeEventListener("pointerdown", jump); document.removeEventListener("keydown", key); };
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function startMaze() {
  let level = 1, player = { x: 1, y: 1 }, cells = [], nextLevelTimer;
  const size = 21;
  const shell = gameShell(`<div class="maze-toolbar"><label>LEVEL <input class="maze-level-input" type="number" min="1" max="10000" value="1"></label><button class="text-button maze-go">Go</button><span> / 10,000</span></div><div class="maze-board" role="grid" aria-label="Generated maze"></div><div class="game-controls maze-controls"><button data-move="up">↑</button><button data-move="left">←</button><button data-move="down">↓</button><button data-move="right">→</button></div>`, "Find the key and reach the exit. Every level has a generated maze.");
  const board = shell.querySelector(".maze-board");
  function generate(levelNumber) {
    level = Math.max(1, Math.min(10000, levelNumber));
    shell.querySelector(".maze-level-input").value = level;
    const random = seededRandom(level * 7919 + 104729);
    cells = Array(size * size).fill(1);
    const visited = Array(100).fill(false), stack = [0];
    visited[0] = true; cells[size + 1] = 0;
    while (stack.length) {
      const current = stack[stack.length - 1], x = current % 10, y = Math.floor(current / 10);
      const choices = [[0,-1],[1,0],[0,1],[-1,0]].sort(() => random() - .5);
      const next = choices.find(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        return nx >= 0 && nx < 10 && ny >= 0 && ny < 10 && !visited[ny * 10 + nx];
      });
      if (!next) { stack.pop(); continue; }
      const [dx, dy] = next, nx = x + dx, ny = y + dy;
      visited[ny * 10 + nx] = true;
      cells[(y * 2 + 1 + dy) * size + (x * 2 + 1 + dx)] = 0;
      cells[(ny * 2 + 1) * size + nx * 2 + 1] = 0;
      stack.push(ny * 10 + nx);
    }
    player = { x: 1, y: 1 };
    render();
  }
  function render() {
    board.innerHTML = cells.map((wall, index) => {
      const x = index % size, y = Math.floor(index / size);
      const type = player.x === x && player.y === y ? "player" : x === size - 2 && y === size - 2 ? "exit" : wall ? "wall" : "floor";
      return `<span class="maze-cell ${type}"></span>`;
    }).join("");
  }
  function move(dx, dy) {
    const nx = player.x + dx, ny = player.y + dy;
    if (nx < 0 || ny < 0 || nx >= size || ny >= size || cells[ny * size + nx]) return;
    player = { x: nx, y: ny };
    if (nx === size - 2 && ny === size - 2) {
      gameMessage(`Maze ${level} escaped! Loading the next one…`);
      nextLevelTimer = setTimeout(() => { if (modal.classList.contains("open")) generate(level === 10000 ? 1 : level + 1); }, 500);
    }
    render();
  }
  const onKey = (event) => {
    const moves = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0], w: [0,-1], s: [0,1], a: [-1,0], d: [1,0] };
    if (moves[event.key] && modal.classList.contains("open")) { event.preventDefault(); move(...moves[event.key]); }
  };
  shell.querySelector(".maze-go").addEventListener("click", () => generate(Number(shell.querySelector(".maze-level-input").value) || 1));
  shell.querySelectorAll("[data-move]").forEach((button) => button.addEventListener("click", () => {
    const moves = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] };
    move(...moves[button.dataset.move]);
  }));
  document.addEventListener("keydown", onKey);
  generate(1);
  gameCleanup = () => { clearTimeout(nextLevelTimer); document.removeEventListener("keydown", onKey); };
}

function startLaser() {
  const shell = gameShell(`<div class="laser-status">Rotate mirrors to guide the beam into the target.</div><div class="laser-board"></div><div class="game-actions"><button class="text-button" data-restart>New layout</button></div>`, "Tap a mirror to rotate it.");
  const board = shell.querySelector(".laser-board");
  let mirrors = [];
  function render() {
    const path = new Set();
    let x = 0, y = 4, dx = 1, dy = 0, solved = false;
    for (let step = 0; step < 30; step++) {
      const key = `${x},${y}`;
      if (x < 0 || x >= 5 || y < 0 || y >= 5 || path.has(key)) break;
      path.add(key);
      if (x === 4 && y === 0) { solved = true; break; }
      const mirror = mirrors.find((item) => item.x === x && item.y === y);
      if (mirror) {
        [dx, dy] = mirror.type === "/" ? [-dy, -dx] : [dy, dx];
      }
      x += dx; y += dy;
    }
    board.innerHTML = Array.from({ length: 25 }, (_, index) => {
      const cx = index % 5, cy = Math.floor(index / 5);
      const mirror = mirrors.find((item) => item.x === cx && item.y === cy);
      const type = cx === 0 && cy === 4 ? "source" : cx === 4 && cy === 0 ? "target" : mirror ? "mirror" : "";
      return `<button class="laser-cell ${type} ${path.has(`${cx},${cy}`) ? "beam" : ""}" data-x="${cx}" data-y="${cy}" ${mirror ? "" : "disabled"}>${type === "source" ? "●" : type === "target" ? "★" : mirror?.type || ""}</button>`;
    }).join("");
    shell.querySelector(".laser-status").textContent = solved ? "Beam connected! You solved it!" : "Rotate mirrors to guide the beam into the target.";
    board.querySelectorAll(".mirror").forEach((button) => button.addEventListener("click", () => {
      const mirror = mirrors.find((item) => item.x === Number(button.dataset.x) && item.y === Number(button.dataset.y));
      mirror.type = mirror.type === "/" ? "\\" : "/";
      render();
    }));
  }
  function shuffle() {
    const spots = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (!(x === 0 && y === 4) && !(x === 4 && y === 0)) spots.push({ x, y });
    spots.sort(() => Math.random() - .5);
    mirrors = spots.slice(0, 8).map((spot) => ({ ...spot, type: Math.random() < .5 ? "/" : "\\" }));
    render();
  }
  setRestart(shuffle);
  shuffle();
}

function startTower() {
  const shell = gameShell(`<div class="tower-score">BLOCKS <b>0</b> / 15</div><div class="tower-pit"></div><button class="tower-drop">Drop block</button>`, "Tap or press Space when the moving block lines up.");
  const pit = shell.querySelector(".tower-pit");
  let stack = [{ x: 120, width: 120 }], x = 0, direction = 1, active = true, frame;
  function render() {
    pit.innerHTML = stack.map((block, index) => `<span class="tower-block ${index === 0 ? "base" : ""}" style="left:${block.x}px;bottom:${index * 18}px;width:${block.width}px"></span>`).join("");
    if (active) pit.insertAdjacentHTML("beforeend", `<span class="tower-block moving" style="left:${x}px;bottom:${stack.length * 18}px;width:${stack[stack.length - 1].width}px"></span>`);
    shell.querySelector(".tower-score b").textContent = stack.length - 1;
  }
  function drop() {
    if (!active) return;
    const base = stack[stack.length - 1], left = Math.max(base.x, x), right = Math.min(base.x + base.width, x + base.width);
    if (right - left < 8) { active = false; gameMessage(`Tower toppled at ${stack.length - 1} blocks. Try again!`); render(); return; }
    stack.push({ x: left, width: right - left });
    x = randomInt(0, 360 - (right - left)); direction = Math.random() < .5 ? 1 : -1;
    if (stack.length > 15) { active = false; gameMessage("Tower complete! Nice stacking."); }
    render();
  }
  const button = shell.querySelector(".tower-drop");
  button.addEventListener("click", drop);
  const key = (event) => { if (event.key === " " && modal.classList.contains("open")) { event.preventDefault(); drop(); } };
  document.addEventListener("keydown", key);
  const timer = setInterval(() => {
    if (!active) return;
    x += direction * 3;
    const width = stack[stack.length - 1].width;
    if (x <= 0 || x + width >= 360) direction *= -1;
    render();
  }, 16);
  render();
  gameCleanup = () => { active = false; clearInterval(timer); document.removeEventListener("keydown", key); };
}

function startQuickDraw() {
  const shell = gameShell(`<div class="quickdraw-scene"><span>🤠</span><strong>READY?</strong></div><button class="quickdraw-button">Start showdown</button>`, "Don't tap before the signal. First to react beats the bot.");
  const button = shell.querySelector(".quickdraw-button");
  let state = "ready", startedAt = 0, timer, cpuTimer;
  button.addEventListener("click", () => {
    if (state === "ready") {
      state = "waiting"; button.textContent = "Hold…";
      timer = setTimeout(() => {
        state = "draw"; startedAt = performance.now();
        button.textContent = "DRAW!";
        button.classList.add("draw-now");
        cpuTimer = setTimeout(() => {
          if (state === "draw") { state = "lost"; button.textContent = "Bot got you! Try again"; gameMessage("Too slow!"); }
        }, randomInt(280, 720));
      }, randomInt(1300, 3500));
    } else if (state === "waiting") {
      clearTimeout(timer); state = "ready"; button.textContent = "Too soon — try again";
    } else if (state === "draw") {
      clearTimeout(cpuTimer);
      const reaction = Math.round(performance.now() - startedAt);
      state = "done"; button.classList.remove("draw-now");
      if (reaction < 360) { button.textContent = `You win! ${reaction} ms — rematch?`; gameMessage("Lightning fast."); }
      else { button.textContent = `Bot won (${reaction} ms). Rematch?`; gameMessage("That bot was quick."); }
    } else {
      state = "ready"; button.textContent = "Start showdown"; button.classList.remove("draw-now");
    }
  });
  gameCleanup = () => { clearTimeout(timer); clearTimeout(cpuTimer); };
}

function startColorClash() {
  const colors = [{ name: "Pink", color: "#ff5dca" }, { name: "Blue", color: "#66f2ff" }, { name: "Green", color: "#a7ff83" }, { name: "Orange", color: "#ffad66" }, { name: "Purple", color: "#9e7cff" }, { name: "Yellow", color: "#ffe66d" }];
  let target = "", score = 0, seconds = 25;
  const shell = gameShell(`${scoreLine("SCORE", 0)}<div class="color-prompt">TAP <b></b></div><div class="color-board">${colors.map((item) => `<button data-color="${item.name}" aria-label="${item.name}" style="--tile-color:${item.color}"></button>`).join("")}</div><div class="game-clock">25</div>`, "Pick the called color. The target changes after every tap.");
  function next() {
    target = colors[randomInt(0, colors.length - 1)].name;
    shell.querySelector(".color-prompt b").textContent = target;
  }
  shell.querySelectorAll("[data-color]").forEach((button) => button.addEventListener("click", () => {
    if (seconds <= 0) return;
    if (button.dataset.color === target) { score += 1; setScore(score); gameMessage("Nice!"); next(); }
    else gameMessage("Wrong one!");
  }));
  next();
  const timer = setInterval(() => {
    seconds -= 1; shell.querySelector(".game-clock").textContent = seconds;
    if (seconds <= 0) { clearInterval(timer); gameMessage(`Time! You scored ${score}.`); }
  }, 1000);
  gameCleanup = () => clearInterval(timer);
}

function startNightWatch() {
  let threats = [0, 0, 0], lives = 3, seconds = 35, active = true;
  const shell = gameShell(`${scoreLine("SHADOWS CLEARED", 0)}<div class="night-hud"><span>TIME <b class="night-time">35</b></span><span>LIGHTS <b class="night-lives">3</b></span></div><div class="night-hall">${threats.map((_, i) => `<button data-hall="${i}" aria-label="Hallway ${i + 1}"><span class="night-shadow"></span><small>HALL ${i + 1}</small></button>`).join("")}</div><div class="game-actions"><button class="text-button" data-restart>Start over</button></div>`, "A strange shadow appears in the halls. Click it before it reaches you.");
  const halls = [...shell.querySelectorAll("[data-hall]")];
  function render() {
    halls.forEach((hall, index) => {
      const shadow = hall.querySelector(".night-shadow");
      shadow.textContent = threats[index] ? ["", "◉", "👁", "☠"][threats[index]] : "";
      hall.dataset.danger = threats[index];
    });
    shell.querySelector(".night-lives").textContent = lives;
    shell.querySelector(".night-time").textContent = seconds;
  }
  halls.forEach((hall, index) => hall.addEventListener("click", () => {
    if (!active) return;
    if (threats[index]) { threats[index] = 0; setScore(Number(stage.querySelector(".game-meta b").textContent) + 1); gameMessage("The hallway is clear… for now."); render(); }
  }));
  const timer = setInterval(() => {
    if (!active) return;
    seconds -= 1;
    threats = threats.map((threat) => threat && Math.random() < .25 ? threat + 1 : threat);
    if (Math.random() < .7) {
      const lane = randomInt(0, 2);
      threats[lane] = Math.min(3, threats[lane] + 1);
    }
    threats.forEach((threat, index) => {
      if (threat >= 3) { lives -= 1; threats[index] = 0; gameMessage("Something rushed past you!"); }
    });
    if (lives <= 0) { active = false; gameMessage("The shadows got in. Try another night."); }
    if (seconds <= 0 && active) { active = false; gameMessage("You made it through the night!"); }
    render();
  }, 1000);
  render();
  setRestart(startNightWatch);
  gameCleanup = () => { active = false; clearInterval(timer); };
}

function startRailRunner() {
  const { canvas, context: ctx } = canvasShell(360, 480, "Switch tracks with ← → or swipe. Collect energy and avoid train cars.");
  const lanes = [78, 180, 282];
  const playerY = 370;
  let lane = 1, playerX = lanes[lane], trains = [], energy = [], speed = 4, score = 0, frame = 0, active = true;
  let animationFrame = 0, swipeStart = null;
  const controls = document.createElement("div");
  controls.className = "game-controls";
  controls.innerHTML = `<button data-step="-1" aria-label="Switch left">←</button><button data-step="1" aria-label="Switch right">→</button>`;
  canvas.after(controls);
  controls.querySelectorAll("[data-step]").forEach((button) => button.addEventListener("click", () => {
    lane = Math.max(0, Math.min(2, lane + Number(button.dataset.step)));
  }));
  const onKey = (event) => {
    if (event.key === "ArrowLeft" || event.key === "a") { lane = Math.max(0, lane - 1); event.preventDefault(); }
    if (event.key === "ArrowRight" || event.key === "d") { lane = Math.min(2, lane + 1); event.preventDefault(); }
  };
  const onPointerDown = (event) => { swipeStart = event.clientX; };
  const onPointerUp = (event) => {
    if (swipeStart === null) return;
    const distance = event.clientX - swipeStart;
    if (Math.abs(distance) > 24) lane = Math.max(0, Math.min(2, lane + (distance < 0 ? -1 : 1)));
    swipeStart = null;
  };
  function draw() {
    const background = ctx.createLinearGradient(0, 0, 0, canvas.height);
    background.addColorStop(0, "#111a2b"); background.addColorStop(1, "#22233b");
    ctx.fillStyle = background; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#293244"; ctx.fillRect(26, 0, 308, 480);
    ctx.strokeStyle = "#6b7787"; ctx.lineWidth = 3;
    lanes.forEach((center) => {
      ctx.beginPath(); ctx.moveTo(center - 34, 0); ctx.lineTo(center - 34, 480); ctx.moveTo(center + 34, 0); ctx.lineTo(center + 34, 480); ctx.stroke();
    });
    ctx.strokeStyle = "rgba(255,255,255,.2)"; ctx.lineWidth = 2;
    for (let y = (frame * speed) % 46 - 46; y < 480; y += 46) {
      ctx.beginPath(); ctx.moveTo(26, y); ctx.lineTo(334, y); ctx.stroke();
    }
    energy.forEach((coin) => {
      ctx.beginPath(); ctx.arc(lanes[coin.lane], coin.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd166"; ctx.fill(); ctx.strokeStyle = "#fff1b0"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#77521d"; ctx.fillRect(lanes[coin.lane] - 2, coin.y - 5, 4, 10);
    });
    trains.forEach((train) => {
      const x = lanes[train.lane] - 29;
      ctx.fillStyle = "#f36b69"; ctx.fillRect(x, train.y, 58, 106);
      ctx.fillStyle = "#ffd49b"; ctx.fillRect(x + 8, train.y + 13, 42, 30);
      ctx.fillStyle = "#933f5a"; ctx.fillRect(x + 6, train.y + 55, 46, 8);
      ctx.fillStyle = "#542c46"; ctx.fillRect(x + 8, train.y + 76, 11, 18); ctx.fillRect(x + 39, train.y + 76, 11, 18);
    });
    ctx.fillStyle = "#59e1d2";
    ctx.fillRect(playerX - 18, playerY, 36, 44);
    ctx.fillStyle = "#173b4a"; ctx.fillRect(playerX - 12, playerY + 8, 24, 11);
    ctx.fillStyle = "#f4fbff"; ctx.fillRect(playerX - 8, playerY + 11, 5, 4); ctx.fillRect(playerX + 3, playerY + 11, 5, 4);
    ctx.fillStyle = "#ffca70"; ctx.fillRect(playerX - 14, playerY + 44, 10, 7); ctx.fillRect(playerX + 4, playerY + 44, 10, 7);
  }
  function tick() {
    if (!active) return;
    frame += 1;
    speed = Math.min(9, speed + .001);
    if (frame % 58 === 0) {
      const first = randomInt(0, 2), blocked = [first];
      if (Math.random() > .5) blocked.push((first + randomInt(1, 2)) % 3);
      blocked.forEach((trainLane) => trains.push({ lane: trainLane, y: -115 }));
      const safeLanes = [0, 1, 2].filter((candidate) => !blocked.includes(candidate));
      energy.push({ lane: safeLanes[randomInt(0, safeLanes.length - 1)], y: -35 });
    }
    trains.forEach((train) => { train.y += speed; });
    energy.forEach((coin) => { coin.y += speed; });
    playerX += (lanes[lane] - playerX) * .28;
    if (trains.some((train) => Math.abs(playerX - lanes[train.lane]) < 40 && train.y + 106 > playerY && train.y < playerY + 50)) {
      active = false;
      gameMessage(`Run over — ${score} points. Restart to hit the tracks again.`);
    }
    energy = energy.filter((coin) => {
      if (coin.lane === lane && Math.abs(coin.y - (playerY + 20)) < 34) { score += 50; setScore(score); return false; }
      return coin.y < canvas.height + 16;
    });
    trains = trains.filter((train) => train.y < canvas.height + 110);
    if (frame % 7 === 0) { score += 1; setScore(score); }
    draw();
    if (active) animationFrame = requestAnimationFrame(tick);
  }
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);
  document.addEventListener("keydown", onKey);
  setRestart(startRailRunner);
  draw();
  animationFrame = requestAnimationFrame(tick);
  gameCleanup = () => {
    active = false;
    cancelAnimationFrame(animationFrame);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerup", onPointerUp);
    document.removeEventListener("keydown", onKey);
  };
}
