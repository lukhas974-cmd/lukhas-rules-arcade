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

function openGame(game) {
  modal.classList.add("open");
  if (game === "math") startMath();
  if (game === "memory") startMemory();
  if (game === "snake") startSnake();
  if (game === "tictactoe") startTicTacToe();
}
function closeGame() {
  modal.classList.remove("open");
  stage.innerHTML = "";
  if (window.snakeLoop) clearInterval(window.snakeLoop);
  window.snakeLoop = null;
}

function startMath() {
  title.textContent = "Math Blitz";
  let score = 0, time = 30, correctAnswer = 0;
  stage.innerHTML = `<div class="math-game"><div class="game-meta"><span>Score <b id="mathScore">0</b></span><span>Time <b id="mathTime">30</b></span></div><div class="math-question" id="mathQuestion"></div><div class="answers" id="mathAnswers"></div></div>`;
  function nextQuestion() {
    const a = Math.floor(Math.random()*12)+2, b = Math.floor(Math.random()*12)+2, op = Math.random()>.5 ? "+" : "×";
    correctAnswer = op === "+" ? a+b : a*b;
    document.getElementById("mathQuestion").textContent = `${a} ${op} ${b}`;
    const answers = new Set([correctAnswer]);
    while (answers.size < 4) answers.add(correctAnswer + Math.floor(Math.random()*15)-7);
    document.getElementById("mathAnswers").innerHTML = [...answers].sort(()=>Math.random()-.5).map(n=>`<button>${n}</button>`).join("");
    document.querySelectorAll(".answers button").forEach(button => button.onclick = () => {
      if (Number(button.textContent) === correctAnswer) score += 10;
      document.getElementById("mathScore").textContent = score;
      nextQuestion();
    });
  }
  nextQuestion();
  const timer = setInterval(() => {
    time -= 1;
    document.getElementById("mathTime").textContent = time;
    if (time <= 0) {
      clearInterval(timer);
      stage.innerHTML = `<div class="math-game"><p class="eyebrow">Final score</p><div class="math-question">${score}</div><button class="play-button" style="margin:auto" onclick="startMath()">Play again</button></div>`;
    }
  },1000);
}

function startMemory() {
  title.textContent = "Memory Match";
  const symbols = ["◆","●","▲","■","★","✚","♠","♥"];
  const cards = [...symbols,...symbols].sort(()=>Math.random()-.5);
  let first = null, lock = false, matches = 0;
  stage.innerHTML = `<div class="memory-game">${cards.map((symbol,index)=>`<button data-index="${index}" data-symbol="${symbol}"></button>`).join("")}</div>`;
  document.querySelectorAll(".memory-game button").forEach(button => button.onclick = () => {
    if (lock || button.classList.contains("revealed") || button.classList.contains("matched")) return;
    button.textContent = button.dataset.symbol;
    button.classList.add("revealed");
    if (!first) { first = button; return; }
    if (first.dataset.symbol === button.dataset.symbol) {
      first.classList.replace("revealed","matched"); button.classList.replace("revealed","matched");
      first = null; matches++;
      if (matches === symbols.length) setTimeout(()=>stage.innerHTML=`<div class="math-game"><p class="eyebrow">Complete</p><div class="math-question">You matched them all!</div><button class="play-button" style="margin:auto" onclick="startMemory()">Play again</button></div>`,350);
    } else {
      lock = true;
      setTimeout(()=>{ first.classList.remove("revealed"); first.textContent=""; button.classList.remove("revealed"); button.textContent=""; first=null; lock=false; },650);
    }
  });
}

function startSnake() {
  title.textContent = "Neon Snake";
  stage.innerHTML = `<div class="snake-wrap"><canvas id="snakeCanvas" width="360" height="360"></canvas><p>Use arrow keys or WASD</p></div>`;
  const canvas = document.getElementById("snakeCanvas"), ctx=canvas.getContext("2d"), size=20;
  let snake=[{x:8,y:8}], food={x:14,y:12}, dir={x:1,y:0};
  function draw() {
    ctx.fillStyle="#090c10";ctx.fillRect(0,0,360,360);
    ctx.strokeStyle="rgba(255,255,255,.025)";
    for(let i=0;i<360;i+=size){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,360);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(360,i);ctx.stroke();}
    ctx.fillStyle="#ff5dca";ctx.shadowBlur=12;ctx.shadowColor="#ff5dca";ctx.fillRect(food.x*size+4,food.y*size+4,size-8,size-8);ctx.shadowBlur=0;
    snake.forEach((part,index)=>{ctx.fillStyle=index===0?"#66f2ff":"#8affc1";ctx.shadowBlur=index===0?12:0;ctx.shadowColor="#66f2ff";ctx.fillRect(part.x*size+2,part.y*size+2,size-4,size-4);});
  }
  function step() {
    const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(head.x<0||head.y<0||head.x>=18||head.y>=18||snake.some(p=>p.x===head.x&&p.y===head.y)){snake=[{x:8,y:8}];dir={x:1,y:0};draw();return;}
    snake.unshift(head);
    if(head.x===food.x&&head.y===food.y){do{food={x:Math.floor(Math.random()*18),y:Math.floor(Math.random()*18)}}while(snake.some(p=>p.x===food.x&&p.y===food.y));}else snake.pop();
    draw();
  }
  document.onkeydown=(event)=>{
    const key=event.key.toLowerCase();
    if(["arrowup","w"].includes(key)&&dir.y!==1)dir={x:0,y:-1};
    if(["arrowdown","s"].includes(key)&&dir.y!==-1)dir={x:0,y:1};
    if(["arrowleft","a"].includes(key)&&dir.x!==1)dir={x:-1,y:0};
    if(["arrowright","d"].includes(key)&&dir.x!==-1)dir={x:1,y:0};
  };
  draw(); window.snakeLoop=setInterval(step,120);
}

function startTicTacToe() {
  title.textContent="Tic Tac Toe";
  let board=Array(9).fill("");
  stage.innerHTML=`<div><div class="ttt-game">${Array(9).fill("").map((_,i)=>`<button data-cell="${i}"></button>`).join("")}</div><div class="ttt-status" id="tttStatus">Your turn</div></div>`;
  function winner(b) {
    for(const line of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]) if(b[line[0]]&&b[line[0]]===b[line[1]]&&b[line[0]]===b[line[2]]) return b[line[0]];
    return b.every(Boolean)?"draw":null;
  }
  function botMove() {
    const empty=board.map((v,i)=>v?"":i).filter(v=>v!== "");
    if(!empty.length)return;
    const move=empty[Math.floor(Math.random()*empty.length)];
    board[move]="O";
    const button=document.querySelector(`[data-cell="${move}"]`);
    button.textContent="○";button.classList.add("o");
  }
  document.querySelectorAll(".ttt-game button").forEach(button=>button.onclick=()=>{
    const i=Number(button.dataset.cell);
    if(board[i])return;
    board[i]="X";button.textContent="×";
    let result=winner(board);
    if(!result){botMove();result=winner(board);}
    if(result){document.getElementById("tttStatus").textContent=result==="draw"?"It's a draw!":result==="X"?"You win!":"Bot wins!";setTimeout(()=>startTicTacToe(),1500);}
  });
}
