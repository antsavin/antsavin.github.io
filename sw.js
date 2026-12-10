* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
}

html, body {
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: fixed;
    touch-action: none;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background-color: #000000;
}

.scoreboard {
    display: flex;
    width: 100%;
    height: 100%;
    position: relative;
}

.half {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: max(20px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) 16px max(16px, env(safe-area-inset-left));
    cursor: pointer;
    position: relative;
    touch-action: manipulation;
    transition: background-color 0.2s, color 0.2s;
}

.white-side {
    background-color: #ffffff;
    color: #111111;
}

.red-side {
    background-color: #d32f2f;
    color: #ffffff;
}

/* Угловые кнопки выбора цвета с отступом от чёлки и скруглений iPhone */
.color-corner {
    position: absolute;
    top: max(12px, env(safe-area-inset-top));
    width: 56px;
    height: 56px;
    background-color: rgba(25, 25, 25, 0.85);
    border: 2px solid rgba(255, 255, 255, 0.45);
    cursor: pointer;
    z-index: 30;
    display: flex;
    align-items: center;
    justify-content: center;
    touch-action: manipulation;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.corner-left {
    left: max(12px, env(safe-area-inset-left));
    border-radius: 16px 0 56px 0;
}

.corner-right {
    right: max(12px, env(safe-area-inset-right));
    border-radius: 0 16px 0 56px;
}

.color-corner::after {
    content: "";
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: conic-gradient(#ff3b30, #ffcc00, #34c759, #007aff, #af52de, #ff3b30);
    border: 2px solid #ffffff;
    position: absolute;
    pointer-events: none;
}

.corner-left::after {
    top: 12px;
    left: 12px;
}

.corner-right::after {
    top: 12px;
    right: 12px;
}

.color-corner input[type="color"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
    border: none;
}

.team-name {
    width: 66%;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    text-align: center;
    font-size: clamp(20px, 3.8vw, 44px);
    font-weight: 800;
    text-transform: uppercase;
    color: inherit;
    outline: none;
    padding: 4px;
    z-index: 2;
    user-select: text;
    -webkit-user-select: text;
    touch-action: manipulation;
}

.team-name:focus {
    border-bottom-color: currentColor;
}

.score {
    flex: 1;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: min(44vw, 68vh);
    font-weight: 900;
    line-height: 0.85;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
}

.reset-btn {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 120px;
    height: 44px;
    border-radius: 60px 60px 0 0;
    border: 2px solid rgba(0, 0, 0, 0.25);
    border-bottom: none;
    background-color: rgba(25, 25, 25, 0.85);
    color: #ffffff;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.08em;
    cursor: pointer;
    z-index: 30;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: 4px;
    touch-action: manipulation;
    transition: background-color 0.2s, transform 0.1s;
}

.reset-btn.holding {
    background-color: #000000;
    transform: translateX(-50%) scale(0.95);
}

@media (orientation: portrait) {
    .scoreboard {
        flex-direction: column;
    }
    .score {
        font-size: min(72vw, 36vh);
    }
}
