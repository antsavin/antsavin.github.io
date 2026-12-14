const APP_VERSION = 'v22';

const sideLeftEl = document.getElementById('side-left');
const sideRightEl = document.getElementById('side-right');
const scoreLeftEl = document.getElementById('score-left');
const scoreRightEl = document.getElementById('score-right');
const nameLeftEl = document.getElementById('name-left');
const nameRightEl = document.getElementById('name-right');
const resetBtn = document.getElementById('reset-btn');

// if (resetBtn) {
//     resetBtn.textContent = `СБРОС ${APP_VERSION}`;
// }

const settingsBtnLeft = document.getElementById('settings-btn-left');
const settingsBtnRight = document.getElementById('settings-btn-right');
const settingsModal = document.getElementById('settings-modal');
const modalTitle = document.getElementById('modal-title');
const modalNameInput = document.getElementById('modal-name-input');
const modalColorInput = document.getElementById('modal-color-input');
const modalCloseBtn = document.getElementById('modal-close-btn');
const presetSwatches = document.querySelectorAll('.preset-swatch');
const helpBtn = document.getElementById('help-btn');
const helpModal = document.getElementById('help-modal');
const helpCloseBtn = document.getElementById('help-close-btn');

function isModalOpen() {
    return !settingsModal.classList.contains('hidden') || !helpModal.classList.contains('hidden');
}

// Состояние команд (по умолчанию БЕЛЫЕ — белый, ЧЕРНЫЕ — чёрный)
const teams = {
    left: {
        sideEl: sideLeftEl,
        nameEl: nameLeftEl,
        scoreEl: scoreLeftEl,
        score: Number(localStorage.getItem('scoreLeft')) || 0,
        name: localStorage.getItem('nameLeft') ?? 'БЕЛЫЕ',
        color: localStorage.getItem('colorLeft') || '#ffffff',
        keys: { score: 'scoreLeft', name: 'nameLeft', color: 'colorLeft' }
    },
    right: {
        sideEl: sideRightEl,
        nameEl: nameRightEl,
        scoreEl: scoreRightEl,
        score: Number(localStorage.getItem('scoreRight')) || 0,
        name: localStorage.getItem('nameRight') ?? 'ЧЕРНЫЕ',
        color: localStorage.getItem('colorRight') || '#111111',
        keys: { score: 'scoreRight', name: 'nameRight', color: 'colorRight' }
    }
};

let activeTeamKey = null;

function getContrastTextColor(hexColor) {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 150 ? '#111111' : '#ffffff';
}

function renderTeam(key) {
    const team = teams[key];
    team.scoreEl.textContent = team.score;
    team.nameEl.textContent = team.name || 'КОМАНДА';
    team.sideEl.style.backgroundColor = team.color;
    team.sideEl.style.color = getContrastTextColor(team.color);

    localStorage.setItem(team.keys.score, team.score);
    localStorage.setItem(team.keys.name, team.name);
    localStorage.setItem(team.keys.color, team.color);
}

function renderAll() {
    renderTeam('left');
    renderTeam('right');
}

// Открытие и работа окна настроек команды
function openTeamSettings(key) {
    activeTeamKey = key;
    const team = teams[key];
    modalTitle.textContent = key === 'left' ? 'Левая команда' : 'Правая команда';
    modalNameInput.value = team.name;
    modalColorInput.value = team.color;
    updatePresetHighlight(team.color);
    settingsModal.classList.remove('hidden');
}

function closeTeamSettings() {
    settingsModal.classList.add('hidden');
    activeTeamKey = null;
}

function updatePresetHighlight(currentColor) {
    const normalized = currentColor.toLowerCase();
    presetSwatches.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.color.toLowerCase() === normalized);
    });
}

modalNameInput.addEventListener('input', (e) => {
    if (!activeTeamKey) return;
    teams[activeTeamKey].name = e.target.value;
    renderTeam(activeTeamKey);
});

modalColorInput.addEventListener('input', (e) => {
    if (!activeTeamKey) return;
    teams[activeTeamKey].color = e.target.value;
    updatePresetHighlight(e.target.value);
    renderTeam(activeTeamKey);
});

presetSwatches.forEach((btn) => {
    btn.addEventListener('click', () => {
        if (!activeTeamKey) return;
        const chosenColor = btn.dataset.color;
        teams[activeTeamKey].color = chosenColor;
        modalColorInput.value = chosenColor;
        updatePresetHighlight(chosenColor);
        renderTeam(activeTeamKey);
    });
});

settingsBtnLeft.addEventListener('click', (e) => {
    e.stopPropagation();
    openTeamSettings('left');
});

settingsBtnRight.addEventListener('click', (e) => {
    e.stopPropagation();
    openTeamSettings('right');
});

modalCloseBtn.addEventListener('click', closeTeamSettings);

settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        closeTeamSettings();
    }
});

helpBtn.addEventListener('click', () => {
    clearAllKeyStates();
    clearTimeout(resetTimer);
    helpModal.classList.remove('hidden');
});

helpCloseBtn.addEventListener('click', () => {
    helpModal.classList.add('hidden');
});

helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) {
        helpModal.classList.add('hidden');
    }
});

// Управление счётом с экрана (короткое нажатие +1, удержание 0.6 сек -1)
function setupTouchControl(key) {
    const team = teams[key];
    const sideEl = team.sideEl;
    let pressTimer = null;
    let isLongPress = false;
    let isTouch = false;

    const start = () => {
        if (isModalOpen()) return;
        isLongPress = false;
        pressTimer = setTimeout(() => {
            if (isModalOpen()) return;
            isLongPress = true;
            if (team.score > 0) {
                team.score--;
                renderTeam(key);
            }
        }, 600);
    };

    const end = () => {
        clearTimeout(pressTimer);
        if (isModalOpen()) return;
        if (!isLongPress) {
            team.score++;
            renderTeam(key);
        }
    };

    const cancel = () => clearTimeout(pressTimer);

    sideEl.addEventListener('touchstart', () => {
        isTouch = true;
        start();
    }, { passive: true });

    sideEl.addEventListener('touchend', (e) => {
        e.preventDefault();
        end();
    });

    sideEl.addEventListener('touchcancel', cancel);

    sideEl.addEventListener('mousedown', () => {
        if (!isTouch) start();
    });

    sideEl.addEventListener('mouseup', () => {
        if (!isTouch) end();
    });

    sideEl.addEventListener('mouseleave', () => {
        if (!isTouch) cancel();
    });
}

setupTouchControl('left');
setupTouchControl('right');

// Обнуление счёта по удержанию кнопки на экране (0.8 сек)
let resetTimer = null;
let isResetTouch = false;

const startReset = (e) => {
    e.stopPropagation();
    resetBtn.classList.add('holding');
    resetTimer = setTimeout(() => {
        teams.left.score = 0;
        teams.right.score = 0;
        renderAll();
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

// Управление с пульта ESP32 (Bluetooth HID клавиатура)
// Левая команда: ArrowLeft (короткое +1, удержание 0.6 сек -1)
// Правая команда: ArrowRight (короткое +1, удержание 0.6 сек -1)
// Сброс счёта: ArrowDown (удержание 0.8 сек)
const RELEASE_GRACE_MS = 180;
const keyStates = {};

function getKeyAction(e) {
    const code = e.code || '';
    const key = e.key || '';
    const keyCode = e.keyCode || e.which || 0;

    if (code === 'ArrowLeft' || key === 'ArrowLeft' || key === 'Left' || keyCode === 37) {
        return 'left';
    }
    if (code === 'ArrowRight' || key === 'ArrowRight' || key === 'Right' || keyCode === 39) {
        return 'right';
    }
    if (code === 'ArrowDown' || key === 'ArrowDown' || key === 'Down' || keyCode === 40) {
        return 'reset';
    }
    return null;
}

function clearAllKeyStates() {
    Object.keys(keyStates).forEach((action) => {
        clearTimeout(keyStates[action].holdTimer);
        clearTimeout(keyStates[action].releaseTimer);
        delete keyStates[action];
    });
    resetBtn.classList.remove('holding');
}

function triggerHoldAction(action, state) {
    state.isLongPress = true;
    if (action === 'left' || action === 'right') {
        if (teams[action].score > 0) {
            teams[action].score--;
            renderTeam(action);
        }
    } else if (action === 'reset') {
        teams.left.score = 0;
        teams.right.score = 0;
        renderAll();
        resetBtn.classList.remove('holding');
    }
}

window.addEventListener('keydown', (e) => {
    console.log(`[${APP_VERSION}] RAW keydown`, {
        key: e.key,
        code: e.code,
        keyCode: e.keyCode,
        which: e.which,
        repeat: e.repeat
    });

    if (isModalOpen()) return;

    const action = getKeyAction(e);
    if (!action) return;

    if (e.cancelable) e.preventDefault();

    const now = performance.now();
    const existing = keyStates[action];

    if (existing) {
        clearTimeout(existing.releaseTimer);
        existing.releaseTimer = null;
        if (!existing.isLongPress && now - existing.startedAt >= (action === 'reset' ? 800 : 600)) {
            clearTimeout(existing.holdTimer);
            triggerHoldAction(action, existing);
        }
        return;
    }

    const holdDelay = action === 'reset' ? 800 : 600;
    const state = {
        startedAt: now,
        isLongPress: false,
        holdTimer: null,
        releaseTimer: null
    };

    if (action === 'reset') {
        resetBtn.classList.add('holding');
    }

    state.holdTimer = setTimeout(() => {
        triggerHoldAction(action, state);
    }, holdDelay);

    keyStates[action] = state;
}, { capture: true, passive: false });

window.addEventListener('keyup', (e) => {
    console.log(`[${APP_VERSION}] RAW keyup`, {
        key: e.key,
        code: e.code,
        keyCode: e.keyCode,
        which: e.which
    });

    const action = getKeyAction(e);
    const state = action ? keyStates[action] : null;
    if (!state) return;

    if (e.cancelable) e.preventDefault();

    clearTimeout(state.releaseTimer);
    state.releaseTimer = setTimeout(() => {
        clearTimeout(state.holdTimer);
        if (action === 'left' || action === 'right') {
            if (!state.isLongPress && !isModalOpen()) {
                teams[action].score++;
                renderTeam(action);
            }
        } else if (action === 'reset') {
            resetBtn.classList.remove('holding');
        }
        delete keyStates[action];
    }, RELEASE_GRACE_MS);
}, { capture: true, passive: false });

window.addEventListener('blur', clearAllKeyStates);
document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearAllKeyStates();
});

renderAll();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js');
    });
}

