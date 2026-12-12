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

document.querySelectorAll("[data-game]").forEach((button) => {
  button.addEventListener("click", () => openGame(button.dataset.game));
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

function filterGames() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll(".game-card").forEach((card) => {
    const categoryMatches = selectedCategory === "all" || card.dataset.category === selectedCategory;
    const searchMatches = card.dataset.name.includes(query);
    card.hidden = !(categoryMatches && searchMatches);
    if (!card.hidden) visible += 1;
  });
  document.getElementById("emptyGames").hidden = visible > 0;
}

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

const gameNames = {
  quick: "Quick Calc",
  times: "Multiplication Rush",
  fractions: "Fraction Frenzy",
  algebra: "Algebra Escape",
  sequence: "Sequence Solver",
  primes: "Prime Hunter",
  geometry: "Area Architect",
  decimals: "Decimal Dash",
  percent: "Percent Blitz",
  powers: "Power Play"
};

function openGame(game) {
  gameCleanup();
  gameCleanup = () => {};
  modal.classList.add("open");
  startMathGame(game);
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

function numericChoices(answer, formatter = String, spread = 12) {
  const values = new Set([answer]);
  while (values.size < 4) {
    const adjustment = randomInt(1, spread) * (Math.random() < .5 ? -1 : 1);
    values.add(answer + adjustment);
  }
  return [...values].sort(() => Math.random() - .5).map((value) => ({
    label: formatter(value),
    value: formatter(value)
  }));
}

function createQuestion(mode) {
  if (mode === "quick") {
    const a = randomInt(8, 90), b = randomInt(2, 12);
    const operation = ["+", "−", "×", "÷"][randomInt(0, 3)];
    let answer;
    if (operation === "+") answer = a + b;
    if (operation === "−") answer = a - b;
    if (operation === "×") answer = a * b;
    if (operation === "÷") { answer = b; }
    const left = operation === "÷" ? a * b : a;
    return { prompt: `${left} ${operation} ${b}`, answer, input: true };
  }
  if (mode === "times") {
    const a = randomInt(3, 15), b = randomInt(3, 15), answer = a * b;
    return { prompt: `${a} × ${b}`, answer: String(answer), choices: numericChoices(answer, String, 15) };
  }
  if (mode === "fractions") {
    const correct = { n: randomInt(2, 8), d: randomInt(3, 10) };
    const options = [correct];
    while (options.length < 4) {
      const option = { n: randomInt(1, 9), d: randomInt(2, 10) };
      if (!options.some((existing) => existing.n * option.d === option.n * existing.d)) options.push(option);
    }
    const winner = options.reduce((best, option) => option.n / option.d > best.n / best.d ? option : best);
    const correctLabel = `${winner.n}/${winner.d}`;
    return {
      prompt: "Tap the greatest fraction",
      answer: correctLabel,
      choices: options.map((option) => ({ label: `${option.n}/${option.d}`, value: `${option.n}/${option.d}` }))
    };
  }
  if (mode === "algebra") {
    const x = randomInt(2, 12), coefficient = randomInt(2, 8), offset = randomInt(1, 20);
    return {
      prompt: `${coefficient}x + ${offset} = ${coefficient * x + offset}  ·  x = ?`,
      answer: String(x),
      choices: numericChoices(x, String, 7)
    };
  }
  if (mode === "sequence") {
    const start = randomInt(1, 10), multiplier = Math.random() < .5 ? 2 : 3;
    const answer = start * multiplier ** 4;
    return {
      prompt: `${start} · ${start * multiplier} · ${start * multiplier ** 2} · ${start * multiplier ** 3} · ?`,
      answer: String(answer),
      choices: numericChoices(answer, String, Math.max(12, Math.floor(answer / 3)))
    };
  }
  if (mode === "primes") {
    const number = randomInt(2, 70);
    const prime = !Array.from({ length: Math.floor(Math.sqrt(number)) - 1 }, (_, i) => i + 2).some((factor) => number % factor === 0);
    return { prompt: `Is ${number} prime or composite?`, answer: prime ? "Prime" : "Composite", choices: ["Prime", "Composite"].map((value) => ({ label: value, value })) };
  }
  if (mode === "geometry") {
    const width = randomInt(3, 16), height = randomInt(3, 16);
    const areaQuestion = Math.random() < .5;
    const answer = areaQuestion ? width * height : 2 * (width + height);
    return {
      prompt: `Rectangle ${width} × ${height}: what is the ${areaQuestion ? "area" : "perimeter"}?`,
      answer: String(answer),
      choices: numericChoices(answer, String, 20)
    };
  }
  if (mode === "decimals") {
    const centsA = randomInt(125, 950), centsB = randomInt(125, 950), answer = (centsA + centsB) / 100;
    const format = (value) => `$${value.toFixed(2)}`;
    return {
      prompt: `$${(centsA / 100).toFixed(2)} + $${(centsB / 100).toFixed(2)} = ?`,
      answer: format(answer),
      choices: numericChoices(answer, format, 5)
    };
  }
  if (mode === "percent") {
    const percentage = [10, 20, 25, 50, 75][randomInt(0, 4)], base = randomInt(2, 24) * 20;
    const answer = percentage * base / 100;
    return {
      prompt: `${percentage}% of ${base}`,
      answer: String(answer),
      choices: numericChoices(answer, String, 20)
    };
  }
  const base = randomInt(2, 15), exponent = Math.random() < .5 ? 2 : 3, answer = base ** exponent;
  return {
    prompt: `${base}${exponent === 2 ? "²" : "³"} = ?`,
    answer: String(answer),
    choices: numericChoices(answer, String, Math.max(15, Math.floor(answer / 3)))
  };
}

function startMathGame(mode) {
  title.textContent = gameNames[mode] || gameNames.quick;
  let score = 0, streak = 0, seconds = 45, questionNumber = 0, currentQuestion;
  let answerTimeout;
  const bestKey = `lukhasMathBest-${mode}`;
  const best = Number(localStorage.getItem(bestKey) || 0);
  stage.innerHTML = `<div class="math-game"><div class="math-scorebar"><div><small>SCORE</small><b id="mathScore">0</b></div><div><small>STREAK</small><b id="mathStreak">0×</b></div><div><small>BEST</small><b id="mathBest">${best}</b></div><div><small>TIME</small><b id="mathTime">45</b></div></div><div class="math-progress"><span id="mathProgress"></span></div><p class="math-round" id="mathRound">ROUND 1</p><div class="math-prompt" id="mathPrompt"></div><div id="mathAnswerArea"></div><p class="math-feedback" id="mathFeedback" aria-live="polite"></p></div>`;

  function nextQuestion() {
    currentQuestion = createQuestion(mode);
    questionNumber += 1;
    document.getElementById("mathRound").textContent = `ROUND ${questionNumber}`;
    document.getElementById("mathPrompt").textContent = currentQuestion.prompt;
    const area = document.getElementById("mathAnswerArea");
    if (currentQuestion.input) {
      area.innerHTML = `<form class="math-input-form"><input id="mathAnswer" type="number" step="any" inputmode="decimal" autocomplete="off" placeholder="Your answer" aria-label="Your answer" required><button class="play-button" type="submit">Lock it in <b>↵</b></button></form>`;
      const answerForm = area.querySelector("form");
      answerForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const answer = Number(document.getElementById("mathAnswer").value);
        answer === currentQuestion.answer ? markAnswer(true) : markAnswer(false);
      });
      document.getElementById("mathAnswer").focus();
    } else {
      area.innerHTML = `<div class="math-choice-grid">${currentQuestion.choices.map((choice, index) => `<button class="math-choice" data-choice="${index}">${choice.label}</button>`).join("")}</div>`;
      area.querySelectorAll("[data-choice]").forEach((button) => button.addEventListener("click", () => {
        const choice = currentQuestion.choices[Number(button.dataset.choice)];
        markAnswer(String(choice.value) === String(currentQuestion.answer));
      }));
    }
    const progress = document.getElementById("mathProgress");
    progress.style.width = `${Math.min(100, (questionNumber % 10) * 10)}%`;
  }

  function markAnswer(correct) {
    if (seconds <= 0) return;
    const feedback = document.getElementById("mathFeedback");
    if (correct) {
      streak += 1;
      score += 100 + Math.min(streak, 10) * 10;
      feedback.textContent = streak > 2 ? `Correct! ${streak} in a row — keep going!` : "That's right! Next one…";
      feedback.className = "math-feedback correct";
    } else {
      streak = 0;
      feedback.textContent = `Not quite — the answer was ${currentQuestion.answer}.`;
      feedback.className = "math-feedback incorrect";
    }
    document.getElementById("mathScore").textContent = score;
    document.getElementById("mathStreak").textContent = `${streak}×`;
    const currentBest = Math.max(best, score);
    document.getElementById("mathBest").textContent = currentBest;
    localStorage.setItem(bestKey, String(currentBest));
    stage.querySelectorAll(".math-choice, .math-input-form button").forEach((button) => { button.disabled = true; });
    clearTimeout(answerTimeout);
    answerTimeout = setTimeout(nextQuestion, 500);
  }

  function finishGame() {
    clearInterval(timer);
    clearTimeout(answerTimeout);
    stage.querySelector(".math-game").innerHTML = `<p class="eyebrow"><span></span> Time's up</p><div class="math-result">${score}</div><p class="math-result-caption">points · best streak ${streak}</p><button class="play-button math-restart">Run it back <b>↻</b></button>`;
    stage.querySelector(".math-restart").addEventListener("click", () => restartGame(() => startMathGame(mode)));
  }

  nextQuestion();
  const timer = setInterval(() => {
    seconds -= 1;
    const timerLabel = document.getElementById("mathTime");
    if (timerLabel) timerLabel.textContent = seconds;
    if (seconds <= 0) finishGame();
  }, 1000);
  gameCleanup = () => { clearInterval(timer); clearTimeout(answerTimeout); };
}
