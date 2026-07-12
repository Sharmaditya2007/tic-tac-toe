// 1. Initial State & Configuration
let boardState = Array(9).fill(null);
let currentPlayer = 'X';
let isGameActive = true;
let moveCount = 0;

// Default scores structure
let scores = {
  X: 0,
  O: 0,
  Draws: 0
};

// Player Names state
let playerNames = {
  X: 'PLAYER X',
  O: 'PLAYER O'
};

// Winning indices map
const winningCombinations = [
  [0, 1, 2], // Row 1
  [3, 4, 5], // Row 2
  [6, 7, 8], // Row 3
  [0, 3, 6], // Col 1
  [1, 4, 7], // Col 2
  [2, 5, 8], // Col 3
  [0, 4, 8], // Diagonal 1
  [2, 4, 6]  // Diagonal 2
];

// Audio variables
let audioCtx = null;
let isMuted = false;

// Global mouse tracker for particle effects
let mouse = { x: -1000, y: -1000 };

// 2. DOM Elements Selection
const cells = document.querySelectorAll('.cell');
const activePlayerEl = document.getElementById('active-player');
const moveCountEl = document.getElementById('move-count');
const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');
const scoreDrawsEl = document.getElementById('score-draws');
const board = document.getElementById('board');
const boardWrapper = document.getElementById('board-wrapper');
const winningLine = document.getElementById('winning-line');
const soundToggle = document.getElementById('sound-toggle');
const btnNewGame = document.getElementById('btn-new-game');
const btnResetScore = document.getElementById('btn-reset-score');
const announcementModal = document.getElementById('announcement-modal');
const btnModalClose = document.getElementById('btn-modal-close');

// Welcome setup modal elements
const setupModal = document.getElementById('setup-modal');
const setupNameX = document.getElementById('setup-name-x');
const setupNameO = document.getElementById('setup-name-o');
const btnStartGame = document.getElementById('btn-start-game');
const labelX = document.getElementById('label-x');
const labelO = document.getElementById('label-o');
const cardX = document.getElementById('card-x');
const cardO = document.getElementById('card-o');

// 3. Setup and Initialization
window.addEventListener('DOMContentLoaded', () => {
  loadData();
  updateScoreboardUI();
  updateTurnIndicator();
  initTheme();
  initSoundToggleUI();
  initParticles();
  initKeyboardNav();
  setupEventListeners();
});

// Load persistent data from localStorage
function loadData() {
  try {
    const savedScores = localStorage.getItem('tic-tac-toe-scores-3d');
    if (savedScores) {
      scores = JSON.parse(savedScores);
    }
    isMuted = localStorage.getItem('tic-tac-toe-muted-3d') === 'true';

    // Retrieve player name configs
    playerNames.X = localStorage.getItem('tic-tac-toe-player-x') || 'PLAYER';
    playerNames.O = 'COMPUTER';

    labelX.textContent = playerNames.X.toUpperCase();
    labelO.textContent = playerNames.O.toUpperCase();
    setupNameX.value = playerNames.X;
    setupNameO.value = playerNames.O;
  } catch (e) {
    console.error('Failed to load data from localStorage', e);
  }
}

// 4. Sound Synthesis Engine (Web Audio API)
function initAudioContext() {
  if (audioCtx) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  } catch (e) {
    console.warn('Web Audio API is not supported or was blocked by this browser.', e);
  }
}

function playSound(type) {
  try {
    initAudioContext();
    if (isMuted || !audioCtx) return;

    // Unsuspend audio context if suspended by browser security policy
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    switch (type) {
      case 'click':
        // Synthetic organic popping sound
        const oscClick = audioCtx.createOscillator();
        const gainClick = audioCtx.createGain();

        oscClick.type = 'triangle';
        oscClick.frequency.setValueAtTime(320, now);
        oscClick.frequency.exponentialRampToValueAtTime(880, now + 0.08);

        gainClick.gain.setValueAtTime(0.001, now);
        gainClick.gain.linearRampToValueAtTime(0.18, now + 0.01);
        gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        oscClick.connect(gainClick);
        gainClick.connect(audioCtx.destination);
        oscClick.start(now);
        oscClick.stop(now + 0.09);
        break;

      case 'hover':
        // Extremely subtle static ticking sound
        const oscHover = audioCtx.createOscillator();
        const gainHover = audioCtx.createGain();

        oscHover.type = 'sine';
        oscHover.frequency.setValueAtTime(520, now);

        gainHover.gain.setValueAtTime(0.001, now);
        gainHover.gain.linearRampToValueAtTime(0.02, now + 0.005);
        gainHover.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

        oscHover.connect(gainHover);
        gainHover.connect(audioCtx.destination);
        oscHover.start(now);
        oscHover.stop(now + 0.035);
        break;

      case 'win':
        // Radiant major key arpeggio
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C4, E4, G4, C5, E5, G5
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          const startDelay = idx * 0.07;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + startDelay);
          osc.frequency.linearRampToValueAtTime(freq * 1.008, now + startDelay + 0.25);

          gain.gain.setValueAtTime(0.001, now + startDelay);
          gain.gain.linearRampToValueAtTime(0.08, now + startDelay + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + startDelay + 0.4);

          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + startDelay);
          osc.stop(now + startDelay + 0.45);
        });
        break;

      case 'draw':
        // Resolving synthesizer low glide
        const oscDraw = audioCtx.createOscillator();
        const gainDraw = audioCtx.createGain();
        const filterDraw = audioCtx.createBiquadFilter();

        oscDraw.type = 'sawtooth';
        oscDraw.frequency.setValueAtTime(260, now);
        oscDraw.frequency.linearRampToValueAtTime(80, now + 0.4);

        filterDraw.type = 'lowpass';
        filterDraw.frequency.setValueAtTime(450, now);
        filterDraw.frequency.linearRampToValueAtTime(150, now + 0.4);

        gainDraw.gain.setValueAtTime(0.001, now);
        gainDraw.gain.linearRampToValueAtTime(0.08, now + 0.05);
        gainDraw.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        oscDraw.connect(filterDraw);
        filterDraw.connect(gainDraw);
        gainDraw.connect(audioCtx.destination);

        oscDraw.start(now);
        oscDraw.stop(now + 0.42);
        break;

      case 'error':
        // Distorted buzzer frequency
        const oscErr = audioCtx.createOscillator();
        const gainErr = audioCtx.createGain();
        const filterErr = audioCtx.createBiquadFilter();

        oscErr.type = 'sawtooth';
        oscErr.frequency.setValueAtTime(140, now);
        oscErr.frequency.setValueAtTime(130, now + 0.08);

        filterErr.type = 'lowpass';
        filterErr.frequency.setValueAtTime(280, now);

        gainErr.gain.setValueAtTime(0.001, now);
        gainErr.gain.linearRampToValueAtTime(0.12, now + 0.02);
        gainErr.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        oscErr.connect(filterErr);
        filterErr.connect(gainErr);
        gainErr.connect(audioCtx.destination);

        oscErr.start(now);
        oscErr.stop(now + 0.18);
        break;
    }
  } catch (audioError) {
    console.warn("Sound playback failed, likely due to browser security restrictions or lack of support:", audioError);
  }
}

// 5. Game State and Play Logic
function setupEventListeners() {
  // Cells click handlers
  cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
    cell.addEventListener('mouseenter', () => {
      if (isGameActive && !cell.classList.contains('marked')) {
        playSound('hover');
      }
    });
  });

  // Controls bar triggers
  soundToggle.addEventListener('click', toggleMute);
  btnNewGame.addEventListener('click', () => {
    playSound('hover');
    startNewGame();
  });
  btnResetScore.addEventListener('click', () => {
    playSound('hover');
    resetScores();
  });

  // Modal plays
  btnModalClose.addEventListener('click', () => {
    playSound('hover');
    startNewGame();
  });

  // Board Tilt Parallax interaction
  document.addEventListener('mousemove', handleBoardTilt);
  boardWrapper.addEventListener('mouseleave', resetBoardTilt);

  // Start Game profile submission trigger
  btnStartGame.addEventListener('click', () => {
    playerNames.X = setupNameX.value.trim() || 'PLAYER';
    playerNames.O = 'COMPUTER';

    localStorage.setItem('tic-tac-toe-player-x', playerNames.X);

    labelX.textContent = playerNames.X.toUpperCase();
    labelO.textContent = playerNames.O.toUpperCase();

    playSound('click');
    setupModal.classList.remove('visible');

    updateTurnIndicator();
  });

  // Global mouse coordinates logger for particles interaction
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });
}

function handleCellClick(e) {
  if (!isGameActive || currentPlayer === 'O') {
    return;
  }
  const cell = e.currentTarget;
  const index = parseInt(cell.getAttribute('data-index'));

  // Prevent double clicks or moves after game ends
  if (boardState[index] !== null) {
    triggerBoardShake();
    playSound('error');
    return;
  }

  makeMove(index);
}

function makeMove(index) {
  // Record Move
  boardState[index] = currentPlayer;
  moveCount++;
  moveCountEl.textContent = moveCount;

  const cell = cells[index];
  // Add animations visually
  cell.classList.add('marked', currentPlayer === 'X' ? 'marked-x' : 'marked-o');
  cell.setAttribute('aria-label', `Cell ${index + 1} marked by Player ${currentPlayer}`);
  playSound('click');

  // Evaluate Win condition
  const winningCombo = checkWin();
  if (winningCombo) {
    handleWin(winningCombo);
  } else if (moveCount === 9) {
    handleDraw();
  } else {
    // Alternate turn
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateTurnIndicator();

    // Trigger AI move if it is O's turn
    if (currentPlayer === 'O' && isGameActive) {
      triggerComputerMove();
    }
  }
}

function triggerComputerMove() {
  // Update turn indicator text to show thinking status
  activePlayerEl.textContent = "CALCULATING...";

  // Wait a short time to simulate computer calculation delay
  setTimeout(() => {
    if (!isGameActive || currentPlayer !== 'O') return;

    // Find best move via Minimax
    const bestMoveInfo = getBestMove(boardState, 'O');
    const bestMoveIndex = bestMoveInfo.index;

    // Play the move
    makeMove(bestMoveIndex);
  }, 800);
}

// Minimax algorithm for Tic-Tac-Toe
function getBestMove(board, player) {
  const availSpots = board.reduce((acc, val, idx) => {
    if (val === null) acc.push(idx);
    return acc;
  }, []);

  if (checkWinningState(board, 'X')) {
    return { score: -10 };
  } else if (checkWinningState(board, 'O')) {
    return { score: 10 };
  } else if (availSpots.length === 0) {
    return { score: 0 };
  }

  const moves = [];
  for (let i = 0; i < availSpots.length; i++) {
    const move = {};
    move.index = availSpots[i];

    board[availSpots[i]] = player;

    if (player === 'O') {
      const result = getBestMove(board, 'X');
      move.score = result.score;
    } else {
      const result = getBestMove(board, 'O');
      move.score = result.score;
    }

    board[availSpots[i]] = null;
    moves.push(move);
  }

  let bestMove;
  if (player === 'O') {
    let bestScore = -10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = 10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }

  return moves[bestMove];
}

function checkWinningState(board, player) {
  for (let combination of winningCombinations) {
    const [a, b, c] = combination;
    if (board[a] === player && board[b] === player && board[c] === player) {
      return true;
    }
  }
  return false;
}

function checkWin() {
  for (let combination of winningCombinations) {
    const [a, b, c] = combination;
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      return combination;
    }
  }
  return null;
}

function handleWin(combination) {
  isGameActive = false;

  // Highlight cells
  combination.forEach(idx => {
    const cell = cells[idx];
    cell.classList.add('winner-cell');
    // Align cell outline glowing variable
    cell.style.setProperty(
      '--win-glow-color',
      currentPlayer === 'X' ? 'var(--player-x-color)' : 'var(--player-o-color)'
    );
  });

  // Render Float Neon 3D line
  drawWinningLine(combination, currentPlayer);

  // Sound and Confetti
  playSound('win');
  startConfettiExplosion();

  // Increment Score
  scores[currentPlayer]++;
  saveScores();
  updateScoreboardUI();

  // Show announcement card
  setTimeout(() => {
    const title = document.getElementById('announcement-title');
    const subtitle = document.getElementById('announcement-subtitle');

    const winnerName = currentPlayer === 'X' ? playerNames.X : playerNames.O;

    title.textContent = "VICTORY!";
    title.style.color = currentPlayer === 'X' ? 'var(--player-x-color)' : 'var(--player-o-color)';
    title.style.textShadow = currentPlayer === 'X' ? 'var(--player-x-glow)' : 'var(--player-o-glow)';

    subtitle.textContent = `${winnerName.toUpperCase()} CONQUERS THE GRID`;
    announcementModal.classList.add('visible');
  }, 1000);
}

function handleDraw() {
  isGameActive = false;
  playSound('draw');

  scores.Draws++;
  saveScores();
  updateScoreboardUI();

  setTimeout(() => {
    const title = document.getElementById('announcement-title');
    const subtitle = document.getElementById('announcement-subtitle');

    title.textContent = "DRAW";
    title.style.color = 'var(--text-color)';
    title.style.textShadow = 'none';

    subtitle.textContent = "THE GRID IS MATCHED";
    announcementModal.classList.add('visible');
  }, 1000);
}

function drawWinningLine(combination, winner) {
  const [a, , c] = combination;

  // Cell position coordinates (percentage based relative to board)
  const x1 = (a % 3) * 33.33 + 16.67;
  const y1 = Math.floor(a / 3) * 33.33 + 16.67;
  const x2 = (c % 3) * 33.33 + 16.67;
  const y2 = Math.floor(c / 3) * 33.33 + 16.67;

  const dx = x2 - x1;
  const dy = y2 - y1;

  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;

  const color = winner === 'X' ? 'var(--player-x-color)' : 'var(--player-o-color)';
  const shadow = winner === 'X' ? 'var(--player-x-glow)' : 'var(--player-o-glow)';

  winningLine.style.background = color;
  winningLine.style.boxShadow = shadow;

  // Pivot placement at cell start
  winningLine.style.left = `${x1}%`;
  winningLine.style.top = `${y1}%`;
  winningLine.style.transform = `translateZ(20px) rotate(${angle}deg)`;

  winningLine.classList.add('active');

  // Trigger reflow to animate length increase
  requestAnimationFrame(() => {
    winningLine.style.width = `${length}%`;
  });
}

function triggerBoardShake() {
  board.classList.remove('shake-board');
  void board.offsetWidth; // Force element repaint reflow
  board.classList.add('shake-board');
  setTimeout(() => board.classList.remove('shake-board'), 400);
}

function updateTurnIndicator() {
  activePlayerEl.className = 'active-player-name';

  // Highlight active player's scorecard
  if (cardX && cardO) {
    cardX.classList.remove('active-turn');
    cardO.classList.remove('active-turn');
  }

  if (currentPlayer === 'X') {
    activePlayerEl.classList.add('player-x');
    activePlayerEl.textContent = playerNames.X.toUpperCase();
    if (cardX) cardX.classList.add('active-turn');
  } else {
    activePlayerEl.classList.add('player-o');
    activePlayerEl.textContent = playerNames.O.toUpperCase();
    if (cardO) cardO.classList.add('active-turn');
  }
}

function updateScoreboardUI() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawsEl.textContent = scores.Draws;
}

function saveScores() {
  try {
    localStorage.setItem('tic-tac-toe-scores-3d', JSON.stringify(scores));
  } catch (e) {
    console.error('Failed to write to localStorage', e);
  }
}

function resetScores() {
  scores.X = 0;
  scores.O = 0;
  scores.Draws = 0;
  saveScores();
  updateScoreboardUI();
}

function startNewGame() {
  boardState.fill(null);
  moveCount = 0;
  moveCountEl.textContent = 0;
  isGameActive = true;
  currentPlayer = 'X';

  // Clean elements classes and styles
  cells.forEach(cell => {
    cell.className = 'cell';
    cell.removeAttribute('style');
    const idx = cell.getAttribute('data-index');
    cell.setAttribute('aria-label', `Cell ${parseInt(idx) + 1}`);
  });

  // Fade out winning line
  winningLine.classList.remove('active');
  winningLine.style.width = '0';

  // Dismiss overlays
  announcementModal.classList.remove('visible');
  updateTurnIndicator();
}

// 6. Theme Switching
function initTheme() {
  document.body.classList.remove('light-theme');
}

// 7. Sound Toggle Configuration
function initSoundToggleUI() {
  if (isMuted) {
    document.body.classList.add('muted');
  } else {
    document.body.classList.remove('muted');
  }
}

function toggleMute() {
  isMuted = !isMuted;
  try {
    localStorage.setItem('tic-tac-toe-muted-3d', isMuted);
  } catch (e) {
    console.error(e);
  }
  document.body.classList.toggle('muted', isMuted);
  if (!isMuted) {
    playSound('hover');
  }
}

// 8. Board Parallax Tilt Effect
function handleBoardTilt(e) {
  const rect = boardWrapper.getBoundingClientRect();

  // Find wrapper center coordinates
  const wrapperCenterX = rect.left + rect.width / 2;
  const wrapperCenterY = rect.top + rect.height / 2;

  const dx = e.clientX - wrapperCenterX;
  const dy = e.clientY - wrapperCenterY;

  // Normalized mouse position coordinates from center (-1 to 1)
  const normX = dx / (window.innerWidth / 2);
  const normY = dy / (window.innerHeight / 2);

  // Maximum rotation angle constraints (degrees)
  const maxRotation = 18;
  const rotY = normX * maxRotation;
  const rotX = -normY * maxRotation; // Negative so mouse up tilts board up

  board.style.transform = `rotateX(${20 + rotX}deg) rotateY(${-15 + rotY}deg) translateZ(100px)`;
}

function resetBoardTilt() {
  // Smoothly snaps board back to initial grid orientation
  board.style.transform = `rotateX(20deg) rotateY(-15deg) translateZ(100px)`;
}

// 9. Floating Particle Background Engine
class Particle {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.radius = Math.random() * 4 + 1.2;

    // Slow drift velocity vectors
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 0.3 + 0.1;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.opacity = Math.random() * 0.4 + 0.2;
  }

  update(isLightTheme) {
    this.x += this.vx;
    this.y += this.vy;

    // Repulsion from global mouse location
    const dx = this.x - mouse.x;
    const dy = this.y - mouse.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 120) {
      const pushForce = (120 - distance) / 120;
      this.x += (dx / distance) * pushForce * 1.6;
      this.y += (dy / distance) * pushForce * 1.6;
    }

    // Wrap particles around borders
    if (this.x < 0) this.x = this.canvas.width;
    if (this.x > this.canvas.width) this.x = 0;
    if (this.y < 0) this.y = this.canvas.height;
    if (this.y > this.canvas.height) this.y = 0;
  }

  draw(ctx, isLightTheme) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

    if (isLightTheme) {
      // Clean styling color
      ctx.fillStyle = `rgba(124, 58, 237, ${this.opacity * 0.45})`;
      ctx.shadowBlur = 0;
    } else {
      // Glowing neon colors
      const typeCyan = this.radius > 3.2;
      ctx.fillStyle = typeCyan
        ? `rgba(0, 240, 255, ${this.opacity})`
        : `rgba(255, 0, 127, ${this.opacity})`;

      if (this.radius > 3.5) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = typeCyan ? '#00f0ff' : '#ff007f';
      } else {
        ctx.shadowBlur = 0;
      }
    }
    ctx.fill();
  }
}

function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particleArray = [];

  function spawn() {
    particleArray = [];
    // Compute quantity depending on screen surface size
    const count = Math.min(65, Math.floor((window.innerWidth * window.innerHeight) / 22000));
    for (let i = 0; i < count; i++) {
      particleArray.push(new Particle(canvas));
    }
  }

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    spawn();
  });

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  spawn();

  function renderLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isLight = document.body.classList.contains('light-theme');

    particleArray.forEach(p => {
      p.update(isLight);
      p.draw(ctx, isLight);
    });

    // Draw lines connecting nearby node items
    ctx.shadowBlur = 0;
    for (let i = 0; i < particleArray.length; i++) {
      for (let j = i + 1; j < particleArray.length; j++) {
        const p1 = particleArray[i];
        const p2 = particleArray[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 100) {
          const strength = (100 - dist) / 100 * 0.15;
          ctx.strokeStyle = isLight
            ? `rgba(124, 58, 237, ${strength})`
            : `rgba(139, 92, 246, ${strength})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(renderLoop);
  }
  renderLoop();
}

// 10. Canvas Confetti Particle System
const confettiCanvas = document.getElementById('confetti-canvas');
const confCtx = confettiCanvas.getContext('2d');
let confettiParticles = [];
let confettiLoopId = null;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

class ConfettiPiece {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 7 + 5;

    // Spread upwards & outwards
    const angle = Math.random() * Math.PI - Math.PI; // Upper hemisphere angle
    const velocity = Math.random() * 11 + 6;
    this.vx = Math.cos(angle) * velocity;
    this.vy = Math.sin(angle) * velocity;

    this.gravity = 0.28;
    this.friction = 0.97;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = (Math.random() - 0.5) * 8;

    // Cyberpunk themed particle colors
    this.color = ['#00f0ff', '#ff007f', '#8b5cf6', '#ffffff', '#ffeb3b'][Math.floor(Math.random() * 5)];
    this.opacity = 1.0;
    this.decay = Math.random() * 0.012 + 0.006;
  }

  update() {
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.rotation += this.rotationSpeed;
    this.opacity -= this.decay;
  }

  draw() {
    confCtx.save();
    confCtx.translate(this.x, this.y);
    confCtx.rotate((this.rotation * Math.PI) / 180);
    confCtx.globalAlpha = Math.max(0, this.opacity);
    confCtx.fillStyle = this.color;
    confCtx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    confCtx.restore();
  }
}

function startConfettiExplosion() {
  cancelAnimationFrame(confettiLoopId);
  confettiParticles = [];
  resizeConfetti();

  const boardRect = board.getBoundingClientRect();
  const originX = boardRect.left + boardRect.width / 2;
  const originY = boardRect.top + boardRect.height / 2;

  // Populate particles
  for (let i = 0; i < 120; i++) {
    confettiParticles.push(new ConfettiPiece(originX, originY));
  }

  function loop() {
    confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    let itemsAlive = false;

    for (let i = 0; i < confettiParticles.length; i++) {
      const p = confettiParticles[i];
      p.update();
      p.draw();
      if (p.opacity > 0 && p.y < confettiCanvas.height) {
        itemsAlive = true;
      }
    }

    if (itemsAlive) {
      confettiLoopId = requestAnimationFrame(loop);
    } else {
      confCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }
  loop();
}

window.addEventListener('resize', () => {
  if (confettiParticles.length > 0) {
    resizeConfetti();
  }
});

// 11. Keyboard Navigation Controls (Accessibility)
function initKeyboardNav() {
  cells.forEach((cell, idx) => {
    cell.addEventListener('keydown', (e) => {
      let targetIdx = -1;

      switch (e.key) {
        case 'ArrowRight':
          targetIdx = idx + 1;
          break;
        case 'ArrowLeft':
          targetIdx = idx - 1;
          break;
        case 'ArrowDown':
          targetIdx = idx + 3;
          break;
        case 'ArrowUp':
          targetIdx = idx - 3;
          break;
        case 'Home':
          targetIdx = 0;
          break;
        case 'End':
          targetIdx = 8;
          break;
      }

      if (targetIdx >= 0 && targetIdx < 9) {
        e.preventDefault(); // Stop standard window scrolling behavior
        cells[targetIdx].focus();
        playSound('hover');
      }
    });
  });
}
