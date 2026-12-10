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
    let isTouch = false;

    const start = (e) => {
        if (e.target.classList.contains('team-name')) return;
        // Снимаем фокус с поля ввода названия, если оно было открыто
        if (document.activeElement && document.activeElement.classList.contains('team-name')) {
            document.activeElement.blur();
        }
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

    const cancel = () => {
        clearTimeout(pressTimer);
    };

    // События для iOS / сенсорных экранов
    sideEl.addEventListener('touchstart', (e) => {
        if (e.target.classList.contains('team-name')) return;
        isTouch = true;
        start(e);
    }, { passive: true });

    sideEl.addEventListener('touchend', (e) => {
        if (e.target.classList.contains('team-name')) return;
        e.preventDefault(); // Блокируем дублирующий синтетический click на iOS
        end(e);
    });

    sideEl.addEventListener('touchcancel', cancel);

    // События для мыши на ПК
    sideEl.addEventListener('mousedown', (e) => {
        if (isTouch) return;
        start(e);
    });

    sideEl.addEventListener('mouseup', (e) => {
        if (isTouch) return;
        end(e);
    });

    sideEl.addEventListener('mouseleave', () => {
        if (!isTouch) cancel();
    });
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

// Обнуление счёта по удержанию кнопки (0.8 сек)
let resetTimer = null;
let isResetTouch = false;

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

resetBtn.addEventListener('touchstart', (e) => {
    isResetTouch = true;
    startReset(e);
}, { passive: true });

resetBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    cancelReset(e);
});

resetBtn.addEventListener('touchcancel', cancelReset);

resetBtn.addEventListener('mousedown', (e) => {
    if (!isResetTouch) startReset(e);
});

resetBtn.addEventListener('mouseup', (e) => {
    if (!isResetTouch) cancelReset(e);
});

resetBtn.addEventListener('mouseleave', (e) => {
    if (!isResetTouch) cancelReset(e);
});

render();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js');
    });
}
