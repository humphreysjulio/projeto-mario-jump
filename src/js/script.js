const board = document.querySelector('.game-board');
const mario = document.querySelector('.mario');
const stage = document.querySelector('.stage');
const startScreen = document.querySelector('.start-screen');
const gameOverScreen = document.querySelector('.game-over-screen');
const scoreEl = document.querySelector('.score');
const bestEl = document.querySelector('.best');
const finalScoreEl = document.querySelector('.final-score-value');
const newRecordEl = document.querySelector('.new-record');
const menuBestEl = document.querySelector('.menu-best-value');

// 'start' | 'running' | 'over'
let state = 'start';
let frame = null;
let restartAllowedAt = 0;

// ---------- Contador ----------
const BEST_KEY = 'mario-jump-best';
let score = 0;

const loadBest = () => {
    try {
        return Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch {
        return 0;
    }
};

const saveBest = (value) => {
    try {
        localStorage.setItem(BEST_KEY, String(value));
    } catch {
        // Sem armazenamento (ex.: janela anônima): o recorde vale só nesta sessão
    }
};

let best = loadBest();

const formatScore = (value) => String(value).padStart(6, '0');

const renderScore = () => {
    scoreEl.textContent = formatScore(score);
    bestEl.textContent = formatScore(best);
    menuBestEl.textContent = formatScore(best);
};

const addPoint = () => {
    score++;
    renderScore();

    scoreEl.classList.remove('pop');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('pop');
};

renderScore();

const jump = () => {
    if (mario.classList.contains('jump')) return;

    mario.classList.add('jump');

    setTimeout(() => {
        mario.classList.remove('jump');
    }, 500);
};

// ---------- Obstáculos ----------
// Canos de vários tamanhos saindo do chão (a altura corta a imagem do cano).
// minSpeed: o cano só aparece quando o jogo já está nessa velocidade,
// porque canos altos precisam de velocidade para dar tempo de pular por cima.
const OBSTACLE_TYPES = [
    { width: 64, height: 58, minSpeed: 0 },    // cano baixinho
    { width: 80, height: 80, minSpeed: 680 },  // cano médio
    { width: 70, height: 92, minSpeed: 720 },  // cano fino e alto
    { width: 80, height: 102, minSpeed: 810 }, // cano inteiro
];

// Velocidade em pixels por segundo: começa devagar e aumenta a cada ponto
const SPEED_START = 550;
const SPEED_PER_POINT = 15;
const SPEED_MAX = 1200;

// Até essa pontuação vem só um cano por vez (o próximo sai quando a tela esvazia)
const SINGLE_UNTIL = 5;

// Tempo (em segundos) entre um cano e o próximo: no começo é longo
// e vai encurtando até chegar no mínimo em GAP_HARD_AT pontos
const GAP_EASY = { min: 1.1, max: 1.8 };
const GAP_HARD = { min: 0.7, max: 1.0 };
const GAP_HARD_AT = 35;

// Área do Mario que conta para a batida (em px, dentro da imagem de 150px)
const MARIO_LEFT = 35;
const MARIO_RIGHT = 120;

// Tolerância no topo do cano: raspar o pé na borda não conta
const TOP_TOLERANCE = 4;

let obstacles = [];
let nextSpawnIn = 0;
let lastTime = 0;
let groundOffset = 0;

const random = (min, max) => min + Math.random() * (max - min);

const currentSpeed = () => Math.min(SPEED_START + score * SPEED_PER_POINT, SPEED_MAX);

const lerp = (from, to, t) => from + (to - from) * t;

const nextGap = () => {
    const t = Math.min(score / GAP_HARD_AT, 1);
    return random(lerp(GAP_EASY.min, GAP_HARD.min, t), lerp(GAP_EASY.max, GAP_HARD.max, t));
};

const spawnObstacle = () => {
    const speed = currentSpeed();
    const available = OBSTACLE_TYPES.filter((t) => speed >= t.minSpeed);
    const type = available[Math.floor(Math.random() * available.length)];

    const el = document.createElement('div');
    el.className = 'obstacle';
    el.style.width = `${type.width}px`;
    el.style.height = `${type.height}px`;
    el.innerHTML = '<img src="./src/images/pipe.png" alt="cano">';

    const obstacle = { el, x: stage.clientWidth, width: type.width, height: type.height, counted: false };
    el.style.transform = `translateX(${obstacle.x}px)`;

    stage.appendChild(el);
    obstacles.push(obstacle);
};

const clearObstacles = () => {
    obstacles.forEach((o) => o.el.remove());
    obstacles = [];
};

const marioBottom = () => parseFloat(window.getComputedStyle(mario).bottom);

const hits = (o, bottom) =>
    o.x < MARIO_RIGHT && o.x + o.width > MARIO_LEFT && bottom < o.height - TOP_TOLERANCE;

const update = (time) => {
    // Tempo desde o último quadro (limitado para não "pular" se a aba ficar em segundo plano)
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    const speed = currentSpeed();

    // Chão anda na mesma velocidade dos obstáculos
    groundOffset = (groundOffset + speed * dt) % 72;
    board.style.setProperty('--gx', `${-groundOffset}px`);

    // No começo só um cano por vez: espera a tela esvaziar para contar o tempo
    const singleMode = score < SINGLE_UNTIL;
    if (!singleMode || obstacles.length === 0) {
        nextSpawnIn -= dt;
    }

    if (nextSpawnIn <= 0) {
        spawnObstacle();
        nextSpawnIn = singleMode ? random(0.2, 0.7) : nextGap();
    }

    const bottom = marioBottom();

    for (const o of obstacles) {
        o.x -= speed * dt;
        o.el.style.transform = `translateX(${o.x}px)`;

        if (hits(o, bottom)) {
            gameOver(bottom);
            return;
        }

        if (!o.counted && o.x + o.width < MARIO_LEFT) {
            o.counted = true;
            addPoint();
        }
    }

    // Remove os que já saíram da tela
    obstacles = obstacles.filter((o) => {
        if (o.x + o.width < -20) {
            o.el.remove();
            return false;
        }
        return true;
    });

    frame = requestAnimationFrame(update);
};

const resetPositions = () => {
    clearObstacles();

    mario.classList.remove('jump');
    mario.style.animation = '';
    mario.style.bottom = '';
    mario.style.width = '';
    mario.style.marginLeft = '';
    mario.src = './src/images/mario.gif';
};

const startGame = () => {
    resetPositions();

    board.classList.remove('over');
    board.classList.add('running');

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');

    score = 0;
    renderScore();

    nextSpawnIn = 0.6;
    state = 'running';
    frame = requestAnimationFrame((time) => {
        lastTime = time;
        frame = requestAnimationFrame(update);
    });
};

const gameOver = (marioPosition) => {
    cancelAnimationFrame(frame);
    state = 'over';
    board.classList.add('over');

    mario.style.animation = 'none';
    mario.style.bottom = `${marioPosition}px`;

    mario.src = './src/images/game-over.png';
    mario.style.width = '75px';
    mario.style.marginLeft = '50px';

    const isNewRecord = score > best;
    if (isNewRecord) {
        best = score;
        saveBest(best);
    }
    renderScore();

    finalScoreEl.textContent = score;
    newRecordEl.classList.toggle('hidden', !isNewRecord);
    gameOverScreen.classList.remove('hidden');

    // Evita reiniciar sem querer com o mesmo toque/tecla da batida
    restartAllowedAt = Date.now() + 600;
};

const handleInput = (event) => {
    if (event.type === 'keydown' && event.repeat) return;

    if (state === 'running') {
        jump();
    } else if (state === 'start') {
        startGame();
    } else if (state === 'over' && Date.now() >= restartAllowedAt) {
        startGame();
    }
};

document.addEventListener('keydown', handleInput);
document.addEventListener('pointerdown', handleInput);
