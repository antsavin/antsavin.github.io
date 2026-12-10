const scoreLeftEl = document.getElementById('score-left');
const scoreRightEl = document.getElementById('score-right');
const nameLeftEl = document.getElementById('name-left');
const nameRightEl = document.getElementById('name-right');

let scoreLeft = Number(localStorage.getItem('scoreLeft')) || 0;
let scoreRight = Number(localStorage.getItem('scoreRight')) || 0;

nameLeftEl.value = localStorage.getItem('nameLeft') || 'ХОЗЯЕВА';
nameRightEl.value = localStorage.getItem('nameRight') || 'ГОСТИ';

function render() {
    scoreLeftEl.textContent = scoreLeft;
    scoreRightEl.textContent = scoreRight;
    localStorage.setItem('scoreLeft', scoreLeft);
    localStorage.setItem('scoreRight', scoreRight);
}

// Сохранение названий команд
nameLeftEl.addEventListener('input', () => localStorage.setItem('nameLeft', nameLeftEl.value));
nameRightEl.addEventListener('input', () => localStorage.setItem('nameRight', nameRightEl.value));

// Короткое нажатие: +1, удержание (0.6 сек): -1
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

render();

// Регистрация Service Worker для работы офлайн
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js');
    });
}
