// ── Constants ──────────────────────────────────────────────
const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

const RANKS = [
  { min: 0,  label: 'Beginner',   color: '#aaa',    next: 3  },
  { min: 3,  label: 'Apprentice', color: '#4fc3f7', next: 8  },
  { min: 8,  label: 'Pro',        color: '#81c784', next: 15 },
  { min: 15, label: 'Expert',     color: '#ffb74d', next: 25 },
  { min: 25, label: 'Master',     color: '#e94560', next: null },
];

const AI_TAUNTS = {
  easy:   ["I'm barely trying 😴", "You might actually win this 😌", "Oops, my mistake 🤖"],
  medium: ["Not bad, human 🤨", "I see what you're doing 👀", "Lucky move... 😤"],
  hard:   ["Resistance is futile 😈", "Calculated. ♟️", "I predicted that 3 moves ago 🧠"],
};
const AI_REACT_WIN  = ["Did you even try? 😂", "Too easy. 🤖", "Come back when you're ready 😎"];
const AI_REACT_LOSE = ["You got lucky!", "This isn't over. 😤", "...Impressive. 👏"];
const AI_REACT_DRAW = ["I'll let you have that one. 🤝", "A draw? Acceptable. 🤖"];

const WIN_REACTIONS  = [
  { emoji: '🎉', msg: 'You Won! Amazing!' },
  { emoji: '🏆', msg: 'Victory is yours!' },
  { emoji: '🌟', msg: 'Unstoppable!'      },
];
const LOSE_REACTIONS = [
  { emoji: '💀', msg: 'ROBO wins... Try again!' },
  { emoji: '🤖', msg: 'Machines rule supreme!'  },
  { emoji: '😬', msg: 'ROBO crushes you!'       },
];
const DRAW_REACTIONS = [
  { emoji: '🤝', msg: "It's a Draw!" },
  { emoji: '😅', msg: 'Nobody wins this time.' },
];

// ── DOM refs ──────────────────────────────────────────────
const screenProfile  = document.getElementById('screen-profile');
const screenMode     = document.getElementById('screen-mode');
const screenGame     = document.getElementById('screen-game');

const avatarDisplay  = document.getElementById('avatar-display');
const avatarGrid     = document.getElementById('avatar-grid');
const usernameInput  = document.getElementById('username-input');
const profileSaveBtn = document.getElementById('profile-save-btn');
const profileError   = document.getElementById('profile-error');

const profileAvatarDisplay  = document.getElementById('profile-avatar-display');
const profileNameDisplay    = document.getElementById('profile-name-display');
const profileRankDisplay    = document.getElementById('profile-rank-display');
const profileStreakDisplay  = document.getElementById('profile-streak-display');
const editProfileBtn        = document.getElementById('edit-profile-btn');

const statWinsEl   = document.getElementById('stat-wins');
const statLossesEl = document.getElementById('stat-losses');
const statDrawsEl  = document.getElementById('stat-draws');
const statStreakEl = document.getElementById('stat-streak');

const rankCurrentLabel = document.getElementById('rank-current-label');
const rankNextLabel    = document.getElementById('rank-next-label');
const rankBarFill      = document.getElementById('rank-bar-fill');
const rankProgressText = document.getElementById('rank-progress-text');

const modePvp        = document.getElementById('mode-pvp');
const modeAi         = document.getElementById('mode-ai');
const modeOnline     = document.getElementById('mode-online');
const diffSelect     = document.getElementById('difficulty-select');
const diffBtns       = document.querySelectorAll('.diff-btn');
const startBtn       = document.getElementById('start-btn');
const themeSelect    = document.getElementById('theme-select');
const timedCheck     = document.getElementById('timed-mode');
const matchFormatEl  = document.getElementById('match-format');
const p2NameSection  = document.getElementById('p2-name-section');
const p2NameInput    = document.getElementById('p2-name-input');

const onlineLobby      = document.getElementById('online-lobby');
const lobbyOptions     = document.getElementById('lobby-options');
const lobbyCreate      = document.getElementById('lobby-create');
const lobbyJoin        = document.getElementById('lobby-join');
const createRoomBtn    = document.getElementById('create-room-btn');
const joinRoomBtn      = document.getElementById('join-room-btn');
const roomCodeDisplay  = document.getElementById('room-code-display');
const roomCodeInput    = document.getElementById('room-code-input');
const joinSubmitBtn    = document.getElementById('join-submit-btn');
const joinError        = document.getElementById('join-error');

const backBtn         = document.getElementById('back-btn');
const boardEl         = document.getElementById('board');
const cells           = document.querySelectorAll('.cell');
const statusEl        = document.getElementById('status');
const scoreXEl        = document.getElementById('score-x');
const scoreOEl        = document.getElementById('score-o');
const scoreDrawEl     = document.getElementById('score-draw');
const labelX          = document.getElementById('label-x');
const labelO          = document.getElementById('label-o');
const restartBtn      = document.getElementById('restart-btn');
const aiPanel         = document.getElementById('ai-panel');
const aiMessageEl     = document.getElementById('ai-message');
const matchInfoEl     = document.getElementById('match-info');
const timerBar        = document.getElementById('timer-bar');
const timerFill       = document.getElementById('timer-fill');
const statsPanelEl    = document.getElementById('stats-panel');
const statsTextEl     = document.getElementById('stats-text');
const rankBadgeEl     = document.getElementById('rank-badge');
const reactionOverlay = document.getElementById('reaction-overlay');
const reactionEmoji   = document.getElementById('reaction-emoji');
const reactionMsg     = document.getElementById('reaction-msg');
const matchOverModal  = document.getElementById('match-over-modal');
const matchOverEmoji  = document.getElementById('match-over-emoji');
const matchOverTitle  = document.getElementById('match-over-title');
const matchOverSub    = document.getElementById('match-over-subtitle');
const matchOverBtn    = document.getElementById('match-over-btn');
const confettiCanvas  = document.getElementById('confetti-canvas');

// ── Persistent data ───────────────────────────────────────
let profile = JSON.parse(localStorage.getItem('ttt-profile') || 'null') || {
  username: '',
  avatar: '😎',
};
let stats = JSON.parse(localStorage.getItem('ttt-stats') || 'null') || {
  wins: 0, losses: 0, draws: 0, streak: 0, bestStreak: 0,
};

function saveProfile() { localStorage.setItem('ttt-profile', JSON.stringify(profile)); }
function saveStats()   { localStorage.setItem('ttt-stats',   JSON.stringify(stats));   }

// ── Game state ────────────────────────────────────────────
let selectedAvatar   = profile.avatar || '😎'; // must be declared before boot
let gameMode         = null;
let difficulty       = 'hard';
let board            = Array(9).fill('');
let currentPlayer    = 'X';
let gameOver         = false;
let scores           = { X: 0, O: 0, draw: 0 };
let matchTarget      = 1;
let isTimed          = false;
let timerInterval    = null;
let timerSeconds     = 5;
let reactionTimer    = null;
let p2Name           = '';

// Online multiplayer state
let socket           = null;
let myMark           = null;
let onlineRoom       = null;
let opponentProfile  = {};

// ── Boot ──────────────────────────────────────────────────
applyTheme(localStorage.getItem('ttt-theme') || 'dark');

if (profile.username) {
  showMenuScreen();
} else {
  showProfileSetup();
}

// ── Theme ──────────────────────────────────────────────────
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeSelect.value = theme;
}

themeSelect.addEventListener('change', () => {
  const t = themeSelect.value;
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('ttt-theme', t); // Fix #2: persist theme
});

// ── Profile setup screen ──────────────────────────────────
function showProfileSetup() {
  screenProfile.classList.remove('hidden');
  screenMode.classList.add('hidden');
  screenGame.classList.add('hidden');
  selectedAvatar = profile.avatar || '😎';
  renderAvatarGrid();
}

function showMenuScreen() {
  screenProfile.classList.add('hidden');
  screenMode.classList.remove('hidden');
  screenGame.classList.add('hidden');

  // Reset online lobby to initial state
  onlineLobby.classList.add('hidden');
  lobbyOptions.classList.remove('hidden');
  lobbyCreate.classList.add('hidden');
  lobbyJoin.classList.add('hidden');
  joinError.classList.add('hidden');
  joinError.textContent = '';
  roomCodeInput.value = '';

  // Reset mode card selection
  modePvp.classList.remove('selected');
  modeAi.classList.remove('selected');
  modeOnline.classList.remove('selected');
  startBtn.classList.add('hidden');
  diffSelect.classList.add('hidden');
  p2NameSection.classList.add('hidden');

  refreshProfileCard();
  refreshStatCards();
  refreshRankProgress();
}

function setAvatarEl(el, av) {
  if (av && av.startsWith('img:')) {
    el.textContent = '';
    const img = document.createElement('img');
    img.src = av.slice(4);
    img.alt = 'avatar';
    img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;';
    el.appendChild(img);
  } else {
    el.textContent = av || '😎';
  }
}

function renderAvatarGrid() {
  setAvatarEl(avatarDisplay, selectedAvatar);
  document.querySelectorAll('.av-opt').forEach(el => {
    el.classList.toggle('selected', el.dataset.av === selectedAvatar);
  });
  usernameInput.value = profile.username || '';
  profileError.classList.add('hidden');
  usernameInput.classList.remove('error');
}

avatarGrid.addEventListener('click', (e) => {
  const opt = e.target.closest('.av-opt');
  if (!opt) return;
  selectedAvatar = opt.dataset.av;
  setAvatarEl(avatarDisplay, selectedAvatar);
  document.querySelectorAll('.av-opt').forEach(o => o.classList.remove('selected'));
  opt.classList.add('selected');
});

profileSaveBtn.addEventListener('click', () => {
  const name = usernameInput.value.trim();
  if (!name) {
    // Fix #4: visual error feedback
    profileError.classList.remove('hidden');
    usernameInput.classList.add('error', 'input-shake');
    usernameInput.addEventListener('animationend', () => usernameInput.classList.remove('input-shake'), { once: true });
    usernameInput.focus();
    return;
  }
  profileError.classList.add('hidden');
  usernameInput.classList.remove('error');
  profile.username = name;
  profile.avatar   = selectedAvatar;
  saveProfile();
  showMenuScreen();
});

editProfileBtn.addEventListener('click', showProfileSetup);

// ── Profile card & stats ──────────────────────────────────
function refreshProfileCard() {
  setAvatarEl(profileAvatarDisplay, profile.avatar);
  profileNameDisplay.textContent   = profile.username;
  const rank = getRank(stats.wins);
  profileRankDisplay.textContent = rank.label;
  profileRankDisplay.style.color = rank.color;
  // Fix #10: show streak on profile card
  profileStreakDisplay.textContent = stats.streak > 0 ? `🔥 ${stats.streak} streak` : '';
}

function refreshStatCards() {
  statWinsEl.textContent   = stats.wins;
  statLossesEl.textContent = stats.losses;
  statDrawsEl.textContent  = stats.draws;
  statStreakEl.textContent = stats.streak;
}

function refreshRankProgress() {
  const rank    = getRank(stats.wins);
  const rankIdx = RANKS.indexOf(rank);
  rankCurrentLabel.textContent = rank.label;
  rankCurrentLabel.style.color = rank.color;

  if (rank.next === null) {
    rankNextLabel.textContent    = '🏆 Max Rank';
    rankProgressText.textContent = 'You reached the top!';
    rankBarFill.style.width      = '100%';
  } else {
    const pct      = Math.min(100, ((stats.wins - rank.min) / (rank.next - rank.min)) * 100);
    const nextRank = RANKS[rankIdx + 1];
    rankNextLabel.textContent    = `→ ${nextRank.label}`;
    rankProgressText.textContent = `${stats.wins - rank.min} / ${rank.next - rank.min} wins`;
    // Fix #12: animate rank bar on each menu visit
    rankBarFill.classList.remove('animate-in');
    rankBarFill.style.width = '0%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      rankBarFill.style.width = pct + '%';
    }));
  }
}

function getRank(wins) {
  return [...RANKS].reverse().find(r => wins >= r.min) || RANKS[0];
}

// ── Mode selection ─────────────────────────────────────────
modePvp.addEventListener('click',    () => selectMode('pvp'));
modeAi.addEventListener('click',     () => selectMode('ai'));
modeOnline.addEventListener('click', () => selectMode('online'));

function selectMode(mode) {
  gameMode = mode;
  modePvp.classList.toggle('selected',    mode === 'pvp');
  modeAi.classList.toggle('selected',     mode === 'ai');
  modeOnline.classList.toggle('selected', mode === 'online');
  diffSelect.classList.toggle('hidden',    mode !== 'ai');
  p2NameSection.classList.toggle('hidden', mode !== 'pvp');
  onlineLobby.classList.toggle('hidden',   mode !== 'online');
  startBtn.classList.toggle('hidden',      mode === 'online');
  if (mode !== 'online') startBtn.classList.remove('hidden');
}

diffBtns.forEach(btn => btn.addEventListener('click', () => {
  diffBtns.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  difficulty = btn.dataset.diff;
}));

startBtn.addEventListener('click', startGame);

// ── Online lobby ──────────────────────────────────────────
function getSocket() {
  if (!socket) {
    socket = io();
    socket.on('room-created', ({ code, mark }) => {
      myMark = mark;
      onlineRoom = code;
      roomCodeDisplay.textContent = code;
      lobbyOptions.classList.add('hidden');
      lobbyCreate.classList.remove('hidden');
    });

    socket.on('opponent-joined', ({ profile: oProfile }) => {
      opponentProfile = oProfile;
      startOnlineGame();
    });

    socket.on('room-joined', ({ mark, opponentProfile: oProfile }) => {
      myMark = mark;
      opponentProfile = oProfile;
      startOnlineGame();
    });

    socket.on('room-error', (msg) => {
      joinError.textContent = msg;
      joinError.classList.remove('hidden');
      joinSubmitBtn.disabled = false;
      joinSubmitBtn.textContent = 'Join Game';
    });

    socket.on('move-made', ({ index, mark }) => {
      currentPlayer = mark;
      playMove(index);
    });

    socket.on('game-restarted', () => resetBoard());

    socket.on('opponent-left', () => {
      gameOver = true;
      clearTimer();
      const banner = document.createElement('div');
      banner.className = 'online-disconnect';
      banner.textContent = '⚠️ Opponent disconnected.';
      document.body.appendChild(banner);
      setTimeout(() => banner.remove(), 4000);
      statusEl.textContent = 'Opponent disconnected.';
    });
  }
  return socket;
}

createRoomBtn.addEventListener('click', () => {
  getSocket().emit('create-room', { profile });
});

joinRoomBtn.addEventListener('click', () => {
  lobbyOptions.classList.add('hidden');
  lobbyJoin.classList.remove('hidden');
  roomCodeInput.focus();
});

joinSubmitBtn.addEventListener('click', () => {
  const code = roomCodeInput.value.trim().toUpperCase();
  if (!code) return;
  joinError.classList.add('hidden');
  joinSubmitBtn.disabled = true;
  joinSubmitBtn.textContent = 'Connecting…';
  getSocket().emit('join-room', { code, profile });
});

roomCodeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') joinSubmitBtn.click();
});

roomCodeDisplay.addEventListener('click', () => {
  navigator.clipboard.writeText(roomCodeDisplay.textContent).catch(() => {});
  roomCodeDisplay.textContent = 'Copied!';
  setTimeout(() => { roomCodeDisplay.textContent = onlineRoom; }, 1200);
});

function startOnlineGame() {
  labelX.textContent = myMark === 'X' ? profile.username : (opponentProfile.username || 'Opponent');
  labelO.textContent = myMark === 'O' ? profile.username : (opponentProfile.username || 'Opponent');
  aiPanel.classList.add('hidden');
  timerBar.classList.add('hidden');
  statsPanelEl.classList.add('hidden');
  scores = { X: 0, O: 0, draw: 0 };
  updateScoreboard();
  matchInfoEl.textContent = '🌐 Online Match';
  screenMode.classList.add('hidden');
  screenGame.classList.remove('hidden');
  resetBoard();
}

// Fix #6: confirm before leaving mid-game
backBtn.addEventListener('click', () => {
  if (!gameOver && board.some(c => c)) {
    if (!confirm('Abandon this game and go back to menu?')) return;
  }
  clearTimer();
  if (gameMode === 'online' && socket) {
    socket.disconnect();
    socket = null;
    myMark = null;
    onlineRoom = null;
    opponentProfile = {};
  }
  showMenuScreen();
});

// ── Game flow ─────────────────────────────────────────────
function startGame() {
  matchTarget = parseInt(matchFormatEl.value);
  isTimed     = timedCheck.checked;
  p2Name      = p2NameInput.value.trim() || 'Player O'; // Fix #11

  labelX.textContent = gameMode === 'ai' ? profile.username : profile.username;
  labelO.textContent = gameMode === 'ai' ? 'ROBO'           : p2Name;

  aiPanel.classList.toggle('hidden', gameMode !== 'ai');
  timerBar.classList.toggle('hidden', !isTimed);

  // Fix #9: hide stats panel in PvP mode
  statsPanelEl.classList.toggle('hidden', gameMode !== 'ai');

  scores = { X: 0, O: 0, draw: 0 };
  updateScoreboard();
  updateMatchInfo();
  updateInGameStats();

  screenMode.classList.add('hidden');
  screenGame.classList.remove('hidden');
  resetBoard();
}

function resetBoard() {
  board         = Array(9).fill('');
  currentPlayer = 'X';
  gameOver      = false;
  boardEl.classList.remove('shake');
  cells.forEach(c => { c.textContent = ''; c.className = 'cell'; });
  statusEl.textContent = playerLabel('X') + "'s turn";
  clearTimer();
  if (isTimed) startTimer();
  if (gameMode === 'ai') setAiMessage(pick(AI_TAUNTS[difficulty] || AI_TAUNTS.hard));
}

cells.forEach(cell => cell.addEventListener('click', onCellClick));
restartBtn.addEventListener('click', () => {
  if (gameMode === 'online') {
    socket.emit('restart-request');
  } else {
    resetBoard();
  }
});

function onCellClick(e) {
  const idx = +e.target.dataset.index;
  if (board[idx] || gameOver) return;
  if (gameMode === 'ai' && currentPlayer === 'O') return;
  if (gameMode === 'online') {
    if (currentPlayer !== myMark) return;
    socket.emit('make-move', { index: idx });
    return; // server echoes back move-made
  }
  playMove(idx);
  if (!gameOver && gameMode === 'ai' && currentPlayer === 'O') {
    statusEl.textContent = 'ROBO is thinking...';
    setTimeout(aiMove, 600 + Math.random() * 400);
  }
}

function playMove(idx) {
  board[idx] = currentPlayer;
  const cell = cells[idx];
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer.toLowerCase(), 'taken');
  clearTimer();

  const combo = getWinCombo();
  if (combo) { combo.forEach(i => cells[i].classList.add('winner')); endGame('win'); return; }
  if (board.every(c => c)) { endGame('draw'); return; }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  statusEl.textContent = playerLabel(currentPlayer) + "'s turn";
  if (isTimed) startTimer();
}

function endGame(result) {
  gameOver = true;
  clearTimer();

  if (result === 'win') {
    scores[currentPlayer]++;
    updateScoreboard();

    if (gameMode === 'online') {
      const iWon = currentPlayer === myMark;
      if (iWon) {
        stats.wins++; stats.streak++; stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
        saveStats();
        showReaction(pick(WIN_REACTIONS));
        launchConfetti();
      } else {
        stats.losses++; stats.streak = 0;
        saveStats();
        boardEl.classList.add('shake');
        showReaction({ emoji: '😤', msg: `${playerLabel(currentPlayer)} Wins! Rematch?` });
      }
    } else if (gameMode === 'ai') {
      if (currentPlayer === 'X') {
        stats.wins++; stats.streak++; stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
        saveStats();
        showReaction(pick(WIN_REACTIONS));
        launchConfetti();
        setAiMessage(pick(AI_REACT_LOSE));
      } else {
        stats.losses++; stats.streak = 0;
        saveStats();
        boardEl.classList.add('shake');
        showReaction(pick(LOSE_REACTIONS));
        setAiMessage(pick(AI_REACT_WIN));
      }
    } else {
      // Fix #8: track PvP wins — X is profile owner, O is guest
      if (currentPlayer === 'X') {
        stats.wins++; stats.streak++; stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      } else {
        stats.losses++; stats.streak = 0;
      }
      saveStats();
      showReaction({ emoji: '🎊', msg: `${playerLabel(currentPlayer)} Wins!` });
      launchConfetti();
    }
  } else {
    scores.draw++;
    updateScoreboard();
    stats.draws++;
    saveStats();
    showReaction(pick(DRAW_REACTIONS));
    if (gameMode === 'ai') setAiMessage(pick(AI_REACT_DRAW));
  }

  updateInGameStats();

  // Fix #1: only run match-over flow when playing a multi-game match
  if (matchTarget > 1) {
    const matchWinner = checkMatchWinner();
    if (matchWinner) {
      setTimeout(() => showMatchOverModal(matchWinner), 1800);
    }
  }
}

function checkMatchWinner() {
  const needed = Math.ceil(matchTarget / 2);
  if (scores.X >= needed) return 'X';
  if (scores.O >= needed) return 'O';
  if (scores.X + scores.O + scores.draw >= matchTarget) return 'draw';
  return null;
}

// Fix #7: styled match-over modal instead of native alert()
function showMatchOverModal(winner) {
  if (winner === 'draw') {
    matchOverEmoji.textContent = '🤝';
    matchOverTitle.textContent = "It's a Tie!";
    matchOverSub.textContent   = `Match ended all square after ${matchTarget} games.`;
  } else {
    const isHuman = winner === 'X' || gameMode !== 'ai';
    matchOverEmoji.textContent = isHuman ? '🏆' : '🤖';
    matchOverTitle.textContent = `${playerLabel(winner)} wins the match!`;
    matchOverSub.textContent   = `Score: ${scores.X} – ${scores.O} (${scores.draw} draws)`;
    if (isHuman) launchConfetti();
  }
  matchOverModal.classList.remove('hidden');
}

matchOverBtn.addEventListener('click', () => {
  matchOverModal.classList.add('hidden');
  showMenuScreen();
});

// ── AI ────────────────────────────────────────────────────
function aiMove() {
  if (gameOver) return;
  let idx;
  if      (difficulty === 'easy')   idx = aiEasy();
  else if (difficulty === 'medium') idx = aiMedium();
  else                              idx = aiBestMove();
  playMove(idx);
}

function aiEasy() {
  const empty = board.map((v,i) => v ? null : i).filter(i => i !== null);
  return pick(empty);
}

function aiMedium() {
  const win = findWinningMove('O'); if (win !== -1) return win;
  const blk = findWinningMove('X'); if (blk !== -1) return blk;
  return aiEasy();
}

// Fix #3: ensure blocking uses correct empty-cell check
function findWinningMove(player) {
  for (const combo of WIN_COMBOS) {
    const marks = combo.map(i => board[i]);
    const playerCount = marks.filter(v => v === player).length;
    const emptyCount  = marks.filter(v => v === '').length;
    if (playerCount === 2 && emptyCount === 1) {
      const emptyIdx = marks.findIndex(v => v === '');
      return combo[emptyIdx];
    }
  }
  return -1;
}

function aiBestMove() {
  let best = -Infinity, move = -1;
  board.forEach((v, i) => {
    if (v) return;
    board[i] = 'O';
    const s = minimax(board, 0, false, -Infinity, Infinity);
    board[i] = '';
    if (s > best) { best = s; move = i; }
  });
  return move;
}

function minimax(b, depth, isMax, alpha, beta) {
  const w = evalBoard(b);
  if (w === 'O') return 10 - depth;
  if (w === 'X') return depth - 10;
  if (b.every(c => c)) return 0;

  if (isMax) {
    let best = -Infinity;
    b.forEach((v, i) => {
      if (v) return;
      b[i] = 'O';
      best = Math.max(best, minimax(b, depth+1, false, alpha, beta));
      b[i] = '';
      alpha = Math.max(alpha, best);
      if (beta <= alpha) return;
    });
    return best;
  } else {
    let best = Infinity;
    b.forEach((v, i) => {
      if (v) return;
      b[i] = 'X';
      best = Math.min(best, minimax(b, depth+1, true, alpha, beta));
      b[i] = '';
      beta = Math.min(beta, best);
      if (beta <= alpha) return;
    });
    return best;
  }
}

function evalBoard(b) {
  for (const [a,c,d] of WIN_COMBOS)
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  return null;
}

function getWinCombo() {
  return WIN_COMBOS.find(combo => combo.every(i => board[i] === currentPlayer)) || null;
}

// ── Timer ──────────────────────────────────────────────────
function startTimer() {
  timerSeconds = 5;
  timerFill.style.width = '100%';
  timerFill.classList.remove('warning');

  timerInterval = setInterval(() => {
    timerSeconds--;
    timerFill.style.width = (timerSeconds / 5 * 100) + '%';
    if (timerSeconds <= 2) timerFill.classList.add('warning');
    if (timerSeconds <= 0) {
      clearTimer();
      if (!gameOver) {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusEl.textContent = playerLabel(currentPlayer) + "'s turn (time's up!)";
        startTimer();
        if (gameMode === 'ai' && currentPlayer === 'O') setTimeout(aiMove, 600);
      }
    }
  }, 1000);
}

function clearTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerFill.style.width = '100%';
  timerFill.classList.remove('warning');
}

// ── Reaction overlay ──────────────────────────────────────
// Fix #5: click to dismiss early
reactionOverlay.addEventListener('click', dismissReaction);

function showReaction(r) {
  reactionEmoji.textContent = r.emoji;
  reactionMsg.textContent   = r.msg;
  reactionOverlay.classList.remove('hidden');
  clearTimeout(reactionTimer);
  reactionTimer = setTimeout(dismissReaction, 2200);
}

function dismissReaction() {
  clearTimeout(reactionTimer);
  reactionOverlay.classList.add('hidden');
}

// ── Confetti ──────────────────────────────────────────────
function launchConfetti() {
  const ctx = confettiCanvas.getContext('2d');
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;

  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: Math.random() * confettiCanvas.height - confettiCanvas.height,
    r: 5 + Math.random() * 8,
    d: 2 + Math.random() * 4,
    color: `hsl(${Math.floor(Math.random() * 360)},80%,60%)`,
    tiltAngle: 0,
    tiltSpeed: 0.1 + Math.random() * 0.2,
  }));

  let frame, elapsed = 0;
  function draw() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    pieces.forEach(p => {
      p.tiltAngle += p.tiltSpeed;
      p.y += p.d;
      const tilt = Math.sin(p.tiltAngle) * 12;
      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + tilt + p.r / 2, p.y);
      ctx.lineTo(p.x + tilt, p.y + tilt + p.r / 2);
      ctx.stroke();
    });
    elapsed++;
    if (elapsed < 120) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
  cancelAnimationFrame(frame);
  draw();
}

// ── Scoreboard & in-game stats ────────────────────────────
function updateScoreboard() {
  scoreXEl.textContent    = scores.X;
  scoreOEl.textContent    = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function updateMatchInfo() {
  matchInfoEl.textContent = matchTarget > 1
    ? `Best of ${matchTarget} · First to ${Math.ceil(matchTarget / 2)}`
    : '';
}

function updateInGameStats() {
  statsTextEl.textContent = `W ${stats.wins}  L ${stats.losses}  D ${stats.draws}  🔥 ${stats.streak}`;
  const rank = getRank(stats.wins);
  rankBadgeEl.textContent = rank.label;
  rankBadgeEl.style.color = rank.color;
}

// ── Helpers ───────────────────────────────────────────────
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function playerLabel(p) {
  if (gameMode === 'online') {
    return p === myMark ? profile.username : (opponentProfile.username || 'Opponent');
  }
  if (p === 'X') return profile.username;
  if (gameMode === 'ai') return 'ROBO';
  return p2Name;
}

function setAiMessage(msg) {
  aiMessageEl.style.opacity = '0';
  setTimeout(() => { aiMessageEl.textContent = msg; aiMessageEl.style.opacity = '1'; }, 200);
}
