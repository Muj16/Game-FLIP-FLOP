const nameInput = document.querySelector('.name-field');
const timer = document.querySelector('.timer-box');
const gameBoard = document.getElementById('.gameBoard');
const leftButtons = document.querySelectorAll('.difficulty-selection .button');
const rightButtons = document.querySelectorAll('.difficulty-selection-right .button');
const tableEl = document.querySelector('.leaderboard-table table');

const IMAGE_BASE = 'images/animals/';
const IMAGE_PREFIX = 'a';   // a1.jpg, a2.jpg, ...
const IMAGE_EXT = '.jpg';

const Difficulty = {
    Easy: { cols: 4, rows: 4 },
    Normal: { cols: 6, rows: 6 },
    Hard: { cols: 8, rows: 8 },
    Expert: { cols: 10, rows: 10 }
};


let firstCard = null;
let secondCard = null;
let lockBoard = false;
let revealedPairs = 0;
let totalPairs = 0;
let currentDifficulty = null;
let timerId = null;
let elapsed = 0;


attachDifficultyHandlers();

function attachDifficultyHandlers() {
    leftButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const level = btn.textContent.trim();
            console.log("Button clicked:", level);
            startGame(level);
        });

    });

};
function startGame(level) {
    // 1) Get player name and validate
    const player = (nameInput.value || '').trim();
    if (!player) {
        nameInput.classList.add('shake');       // Shake animation
        nameInput.focus();                      // Focus input
        setTimeout(() => nameInput.classList.remove('shake'), 400);
        return;                                 // Stop game start if no name
    }

    // 2) Get difficulty configuration
    const conf = Difficulty[level];             // Make sure DIFFICULTY object exists
    if (!conf) {
        alert('Unknown Difficulty: ' + level);
        return;
    }

    // 3) Initialize game state
    currentDifficulty = level;
    const { cols, rows } = conf;
    totalPairs = (cols * rows) / 2;
    revealedPairs = 0;
    firstCard = secondCard = null;
    lockBoard = false;

    // 4) Build deck and render board
    const deck = buildDeck(totalPairs);        // Function that creates the card deck
    renderBoard(deck, cols);                   // Function that renders the board grid

    // 5) Reset and start timer
    stopTimer();                               // Stop previous timer if running
    elapsed = 0;
    renderTimer();                             // Display initial timer
    timerId = setInterval(() => {
        elapsed++;
        renderTimer();
    }, 1000);
}
function buildDeck(pairsNeeded) {
    const unique = [];
    for (let i = 1; i <= pairsNeeded; i++) {
        unique.push(`${IMAGE_BASE}${IMAGE_PREFIX}${i}${IMAGE_EXT}`);
    }
    // duplicate for pairs
    const deck = [...unique, ...unique];
    // shuffle
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

function renderBoard(deck, cols) {
    // set grid columns
    gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    gameBoard.innerHTML = '';

    deck.forEach(src => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.value = src;

        const inner = document.createElement('div');
        inner.className = 'card-inner';

        const back = document.createElement('div');
        back.className = 'card-face card-back';

        const front = document.createElement('div');
        front.className = 'card-face card-front';

        const img = document.createElement('img');
        img.src = src;
        img.alt = 'animal';

        front.appendChild(img);
        inner.appendChild(back);
        inner.appendChild(front);
        card.appendChild(inner);

        card.addEventListener('click', () => onCardClick(card));
        gameBoard.appendChild(card);
    });
}