// Elementos da UI
const screens = {
    start: document.getElementById('start-screen'),
    game: document.getElementById('game-screen'),
    levelComplete: document.getElementById('level-complete-screen'),
    win: document.getElementById('win-screen'),
    lose: document.getElementById('lose-screen')
};

const board = document.getElementById('game-board');
const timeDisplay = document.getElementById('time-display');
const levelDisplay = document.getElementById('level-display');

// Botões
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('next-level-btn').addEventListener('click', nextLevel);
document.getElementById('restart-win-btn').addEventListener('click', resetGame);
document.getElementById('restart-lose-btn').addEventListener('click', retryLevel);

// Imagens para o jogo (Tema A Princesa e o Sapo Pixelado)
const allImages = ['paquecas.png', 'trompete.png', 'beijo.png', 'coroa.png', 'sapo.png', 'vestido.png'];

// Configuração dos Níveis
const levels = [
    { level: 1, pairs: 3, time: 15, class: 'level-1' },
    { level: 2, pairs: 4, time: 12, class: 'level-2' },
    { level: 3, pairs: 6, time: 20, class: 'level-3' }
];

// Estado do Jogo
let currentLevelIndex = 0;
let timeRemaining = 0;
let timerInterval = null;
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let isBoardLocked = false;

function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.add('hidden'));
    screens[screenName].classList.remove('hidden');
}

function startGame() {
    currentLevelIndex = 0;
    loadLevel();
}

function retryLevel() {
    loadLevel();
}

function nextLevel() {
    currentLevelIndex++;
    if (currentLevelIndex < levels.length) {
        loadLevel();
    } else {
        showScreen('win');
    }
}

function resetGame() {
    currentLevelIndex = 0;
    showScreen('start');
}

function loadLevel() {
    const config = levels[currentLevelIndex];
    levelDisplay.textContent = config.level;
    timeRemaining = config.time;
    timeDisplay.textContent = timeRemaining;

    // Limpar e configurar o tabuleiro
    board.innerHTML = '';
    board.className = `board ${config.class}`;

    matchedPairs = 0;
    flippedCards = [];
    isBoardLocked = false;
    clearInterval(timerInterval);

    generateCards(config.pairs);
    showScreen('game');
    startTimer();
}

function generateCards(pairsCount) {
    // Selecionar imagens para o nível
    const levelImages = allImages.slice(0, pairsCount);
    // Criar array com pares e embaralhar
    const cardValues = [...levelImages, ...levelImages];
    cardValues.sort(() => Math.random() - 0.5);

    cardValues.forEach((imageSrc, index) => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card');
        cardElement.dataset.image = imageSrc;
        cardElement.dataset.index = index;

        cardElement.innerHTML = `
            <div class="card-face card-front"></div>
            <div class="card-face card-back">
                <img src="${imageSrc}" alt="card image" class="card-img" />
            </div>
        `;

        cardElement.addEventListener('click', () => flipCard(cardElement));
        board.appendChild(cardElement);
    });
}

function flipCard(card) {
    if (isBoardLocked || card.classList.contains('flipped') || card.classList.contains('matched')) return;

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        checkMatch();
    }
}

function checkMatch() {
    isBoardLocked = true;
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.image === card2.dataset.image;

    if (isMatch) {
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            flippedCards = [];
            isBoardLocked = false;

            checkLevelComplete();
        }, 300); // tempo pequeno para ver o feedback visual
    } else {
        setTimeout(() => {
            card1.classList.add('error');
            card2.classList.add('error');

            setTimeout(() => {
                card1.classList.remove('flipped', 'error');
                card2.classList.remove('flipped', 'error');
                flippedCards = [];
                isBoardLocked = false;
            }, 500); // tempo de shake
        }, 500); // tempo que as cartas ficam viradas
    }
}

function checkLevelComplete() {
    const config = levels[currentLevelIndex];
    if (matchedPairs === config.pairs) {
        clearInterval(timerInterval);
        setTimeout(() => {
            if (currentLevelIndex + 1 < levels.length) {
                showScreen('levelComplete');
            } else {
                showScreen('win');
            }
        }, 500);
    }
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeRemaining--;
        timeDisplay.textContent = timeRemaining;

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            isBoardLocked = true;
            setTimeout(() => showScreen('lose'), 500);
        }
    }, 1000);
}
