const sideLeftEl = document.getElementById('side-left');
const sideRightEl = document.getElementById('side-right');
const scoreLeftEl = document.getElementById('score-left');
const scoreRightEl = document.getElementById('score-right');
const nameLeftEl = document.getElementById('name-left');
const nameRightEl = document.getElementById('name-right');
const colorLeftEl = document.getElementById('color-left');
const colorRightEl = document.getElementById('color-right');
const resetBtn = document.getElementById('reset-btn');

let scoreLeft = Number(localStorage.getItem('scoreLeft')) || 0;
let scoreRight = Number(localStorage.getItem('scoreRight')) || 0;

nameLeftEl.value = localStorage.getItem('nameLeft') ?? 'БЕЛЫЕ';
nameRightEl.value = localStorage.getItem('nameRight') ?? 'ЧЕРНЫЕ';

const savedColorLeft = localStorage.getItem('colorLeft') || '#ffffff';
const savedColorRight = localStorage.getItem('colorRight') || '#d32f2f';

// Автоматический подбор контрастного цвета текста (чёрный или белый) под выбранный фон
function getContrastTextColor(hexColor) {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 150 ? '#111111' : '#ffffff';
}

function applySideColor(sideEl, inputEl, hexColor, storageKey) {
    sideEl.style.backgroundColor = hexColor;
    sideEl.style.color = getContrastTextColor(hexColor);
    inputEl.value = hexColor;
    localStorage.setItem(storageKey, hexColor);
}

applySideColor(sideLeftEl, colorLeftEl, savedColorLeft, 'colorLeft');
applySideColor(sideRightEl, colorRightEl, savedColorRight, 'colorRight');

colorLeftEl.addEventListener('input', (e) => {
    applySideColor(sideLeftEl, colorLeftEl, e.target.value, 'colorLeft');
});

colorRightEl.addEventListener('input', (e) => {
    applySideColor(sideRightEl, colorRightEl, e.target.value, 'colorRight');
});

function render() {
    scoreLeftEl.textContent = scoreLeft;
    scoreRightEl.textContent = scoreRight;
    localStorage.setItem('scoreLeft', scoreLeft);
    localStorage.setItem('scoreRight', scoreRight);
}

nameLeftEl.addEventListener('input', () => localStorage.setItem('nameLeft', nameLeftEl.value));
nameRightEl.addEventListener('input', () => localStorage.setItem('nameRight', nameRightEl.value));

function isInteractiveElement(target) {
    return target.closest('.team-name') || target.closest('.color-corner') || target.closest('.reset-btn');
}

function setupTouchControl(sideEl, onIncrement, onDecrement) {
    let pressTimer = null;
    let isLongPress = false;
    let isTouch = false;

    const start = (e) => {
        if (isInteractiveElement(e.target)) return;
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
        if (isInteractiveElement(e.target)) return;
        clearTimeout(pressTimer);
        if (!isLongPress) {
            onIncrement();
        }
    };

    const cancel = () => {
        clearTimeout(pressTimer);
    };

    sideEl.addEventListener('touchstart', (e) => {
        if (isInteractiveElement(e.target)) return;
        isTouch = true;
        start(e);
    }, { passive: true });

    sideEl.addEventListener('touchend', (e) => {
        if (isInteractiveElement(e.target)) return;
        e.preventDefault();
        end(e);
    });

    sideEl.addEventListener('touchcancel', cancel);

    sideEl.addEventListener('mousedown', (e) => {
        if (isTouch || isInteractiveElement(e.target)) return;
        start(e);
    });

    sideEl.addEventListener('mouseup', (e) => {
        if (isTouch || isInteractiveElement(e.target)) return;
        end(e);
    });

    sideEl.addEventListener('mouseleave', () => {
        if (!isTouch) cancel();
    });
}

setupTouchControl(
    sideLeftEl,
    () => { scoreLeft++; render(); },
    () => { if (scoreLeft > 0) scoreLeft--; render(); }
);

setupTouchControl(
    sideRightEl,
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
