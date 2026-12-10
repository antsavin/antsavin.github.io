const scoreLeftEl = document.getElementById('score-left');
const scoreRightEl = document.getElementById('score-right');
const nameLeftEl = document.getElementById('name-left');
const nameRightEl = document.getElementById('name-right');
const resetBtn = document.getElementById('reset-btn');

let scoreLeft = Number(localStorage.getItem('scoreLeft')) || 0;
let scoreRight = Number(localStorage.getItem('scoreRight')) || 0;

nameLeftEl.value = localStorage.getItem('nameLeft') ?? 'БЕЛЫЕ';
nameRightEl.value = localStorage.getItem('nameRight') ?? 'ЧЕРНЫЕ';

function render() {
    scoreLeftEl.textContent = scoreLeft;
    scoreRightEl.textContent = scoreRight;
    localStorage.setItem('scoreLeft', scoreLeft);
    localStorage.setItem('scoreRight', scoreRight);
}

nameLeftEl.addEventListener('input', () => localStorage.setItem('nameLeft', nameLeftEl.value));
nameRightEl.addEventListener('input', () => localStorage.setItem('nameRight', nameRightEl.value));

function setupTouchControl(sideEl, onIncrement, onDecrement) {
    let pressTimer = null;
    let isLongPress = false;

    const start = (e) => {
        if (e.target.classList.contains('team-name')) return;
        isLongPress = false;
        pressTimer = setTimeout(() => {
            isLongPress = true;
            onDecrement();
        }, 600);
    };

    const end = (e) => {
        if (e.target.classList.contains('team-name')) return;
        clearTimeout(pressTimer);
        if (!isLongPress) {
            onIncrement();
        }
    };

    const cancel = () => clearTimeout(pressTimer);

    sideEl.addEventListener('pointerdown', start);
    sideEl.addEventListener('pointerup', end);
    sideEl.addEventListener('pointercancel', cancel);
}

setupTouchControl(
    document.getElementById('side-left'),
    () => { scoreLeft++; render(); },
    () => { if (scoreLeft > 0) scoreLeft--; render(); }
);

setupTouchControl(
    document.getElementById('side-right'),
    () => { scoreRight++; render(); },
    () => { if (scoreRight > 0) scoreRight--; render(); }
);

// Обнуление счёта по удержанию кнопки (0.8 сек), чтобы избежать случайных нажатий
let resetTimer = null;

const startReset = (e) => {
    e.stopPropagation();
    resetBtn.classList.add('holding');
    resetTimer = setTimeout(() => {
        scoreLeft = 0;
        scoreRight = 0;
        render();
        resetBtn.classList.remove('holding');
    }, 800);
};

const cancelReset = (e) => {
    e.stopPropagation();
    clearTimeout(resetTimer);
    resetBtn.classList.remove('holding');
};

resetBtn.addEventListener('pointerdown', startReset);
resetBtn.addEventListener('pointerup', cancelReset);
resetBtn.addEventListener('pointerleave', cancelReset);
resetBtn.addEventListener('pointercancel', cancelReset);

render();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js');
    });
}
