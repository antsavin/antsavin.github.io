const sideLeftEl = document.getElementById('side-left');
const sideRightEl = document.getElementById('side-right');
const scoreLeftEl = document.getElementById('score-left');
const scoreRightEl = document.getElementById('score-right');
const nameLeftEl = document.getElementById('name-left');
const nameRightEl = document.getElementById('name-right');
const resetBtn = document.getElementById('reset-btn');

const settingsBtnLeft = document.getElementById('settings-btn-left');
const settingsBtnRight = document.getElementById('settings-btn-right');
const settingsModal = document.getElementById('settings-modal');
const modalTitle = document.getElementById('modal-title');
const modalNameInput = document.getElementById('modal-name-input');
const modalColorInput = document.getElementById('modal-color-input');
const modalCloseBtn = document.getElementById('modal-close-btn');
const presetSwatches = document.querySelectorAll('.preset-swatch');

// Состояние команд (по умолчанию dfgdfgdfБЕЛЫЕ — белый, ЧЕРНЫЕ — чёрный)sdsd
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

// Управление счётом по всей площади половины (короткое нажатие +1, удержание -1)
function setupTouchControl(key) {
    const team = teams[key];
    const sideEl = team.sideEl;
    let pressTimer = null;
    let isLongPress = false;
    let isTouch = false;

    const start = () => {
        if (!settingsModal.classList.contains('hidden')) return;
        isLongPress = false;
        pressTimer = setTimeout(() => {
            isLongPress = true;
            if (team.score > 0) {
                team.score--;
                renderTeam(key);
            }
        }, 600);
    };

    const end = () => {
        if (!settingsModal.classList.contains('hidden')) return;
        clearTimeout(pressTimer);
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

// Обнуление счёта по удержанию кнопки (0.8 сек)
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

renderAll();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js');
    });
}