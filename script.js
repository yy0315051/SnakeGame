const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const restartBtn = document.getElementById('restartBtn');
const speedSelect = document.getElementById('speedSelect');
const scoreEl = document.getElementById('score');
const overlay = document.getElementById('overlay');
const finalScoreEl = document.getElementById('finalScore');

const tileSize = 20; // 每格像素
const tiles = canvas.width / tileSize; // 20x20 网格

let snake = [];
let dir = { x: 1, y: 0 }; // 初始向右
let nextDir = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let speedMs = Number(speedSelect.value);
let timer = null;
let running = false;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function placeFood() {
  while (true) {
    const fx = randInt(0, tiles - 1);
    const fy = randInt(0, tiles - 1);
    if (!snake.some(s => s.x === fx && s.y === fy)) {
      food = { x: fx, y: fy };
      break;
    }
  }
}

function resetGame() {
  const cx = Math.floor(tiles / 2);
  const cy = Math.floor(tiles / 2);
  snake = [
    { x: cx - 1, y: cy },
    { x: cx, y: cy },
    { x: cx + 1, y: cy }
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = String(score);
  placeFood();
  overlay.classList.add('hidden');
}

function startGame() {
  if (running) return;
  speedMs = Number(speedSelect.value);
  running = true;
  timer = setInterval(tick, speedMs);
}

function pauseGame() {
  if (!running) return;
  running = false;
  clearInterval(timer);
  timer = null;
}

function restartGame() {
  pauseGame();
  resetGame();
  startGame();
}

function changeSpeed() {
  speedMs = Number(speedSelect.value);
  if (running) {
    clearInterval(timer);
    timer = setInterval(tick, speedMs);
  }
}

function gameOver() {
  pauseGame();
  finalScoreEl.textContent = String(score);
  overlay.classList.remove('hidden');
}

function update() {
  // 应用最新方向（防止同一帧多次改动）
  dir = nextDir;
  const head = snake[snake.length - 1];
  const newHead = { x: head.x + dir.x, y: head.y + dir.y };

  // 撞墙检测
  if (newHead.x < 0 || newHead.x >= tiles || newHead.y < 0 || newHead.y >= tiles) {
    gameOver();
    return;
  }

  // 撞到自己
  if (snake.some(s => s.x === newHead.x && s.y === newHead.y)) {
    gameOver();
    return;
  }

  // 吃食物
  const eats = newHead.x === food.x && newHead.y === food.y;
  snake.push(newHead);
  if (eats) {
    score += 10;
    scoreEl.textContent = String(score);
    placeFood();
  } else {
    snake.shift(); // 正常移动，去掉尾巴
  }
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * tileSize, y * tileSize, tileSize - 1, tileSize - 1);
}

function drawBg() {
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // 轻微棋盘效果
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = 'rgba(51,65,85,0.15)';
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }
  }
}

function draw() {
  drawBg();
  // 食物
  drawCell(food.x, food.y, '#ef4444');
  // 蛇
  for (let i = 0; i < snake.length; i++) {
    const s = snake[i];
    const color = i === snake.length - 1 ? '#22c55e' : '#16a34a';
    drawCell(s.x, s.y, color);
  }
}

function tick() {
  update();
  draw();
}

function setDirection(dx, dy) {
  // 防止直接反向
  if (snake.length > 1) {
    const head = snake[snake.length - 1];
    const neck = snake[snake.length - 2];
    const current = { x: head.x - neck.x, y: head.y - neck.y };
    if (current.x === -dx && current.y === -dy) {
      return; // 反向，忽略
    }
  }
  nextDir = { x: dx, y: dy };
}

// 键盘控制
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') setDirection(0, -1);
  else if (k === 'arrowdown' || k === 's') setDirection(0, 1);
  else if (k === 'arrowleft' || k === 'a') setDirection(-1, 0);
  else if (k === 'arrowright' || k === 'd') setDirection(1, 0);
  else if (k === ' ') { // 空格开始/暂停
    if (running) pauseGame(); else startGame();
  }
});

// 移动端按钮
document.querySelectorAll('.mobile-controls button').forEach(btn => {
  btn.addEventListener('click', () => {
    const dir = btn.getAttribute('data-dir');
    if (dir === 'up') setDirection(0, -1);
    if (dir === 'down') setDirection(0, 1);
    if (dir === 'left') setDirection(-1, 0);
    if (dir === 'right') setDirection(1, 0);
  });
});

// 顶部按钮
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', () => { pauseGame(); resetGame(); draw(); });
restartBtn.addEventListener('click', restartGame);
speedSelect.addEventListener('change', changeSpeed);

// 初始化
resetGame();
draw();