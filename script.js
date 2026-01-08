// ============ CONSTANTS ============
const CONSTANTS = {
    STORAGE_KEY: 'timer_app_state',
    UPDATE_INTERVAL: 100,
    HOLD_DURATION: 1500,
    TOAST_DURATION: 3000
};

// ============ STATE ============
let state = {
    accumulatedTime: 0,
    startTime: null,
    isRunning: false,
    mode: 'up' // 'up' or 'down'
};

let interval = null;
let holdTimeout = null;

// ============ DOM ELEMENTS ============
const elements = {
    display: document.getElementById('timer-display'),
    startBtn: document.getElementById('start-btn'),
    resetBtn: document.getElementById('reset-btn'),
    modeToggle: document.getElementById('mode-toggle-checkbox'),
    modeToggleContainer: document.querySelector('.mode-toggle'),
    toast: document.getElementById('toast')
};

// ============ UTILITIES ============
function formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [
        hrs.toString().padStart(2, '0'),
        mins.toString().padStart(2, '0'),
        secs.toString().padStart(2, '0')
    ].join(':');
}

function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add('show');
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, CONSTANTS.TOAST_DURATION);
}

// ============ STATE MANAGEMENT ============
function loadState() {
    const savedState = localStorage.getItem(CONSTANTS.STORAGE_KEY);
    if (!savedState) return;

    try {
        const parsed = JSON.parse(savedState);
        state = {
            accumulatedTime: parseInt(parsed.accumulatedTime) || 0,
            startTime: parsed.startTime ? parseInt(parsed.startTime) : null,
            isRunning: false, // Always start stopped for safety
            mode: parsed.mode || 'up'
        };
    } catch (e) {
        console.error('Failed to parse saved state', e);
    }
}

function saveState() {
    localStorage.setItem(CONSTANTS.STORAGE_KEY, JSON.stringify(state));
}

// ============ TIMER LOGIC ============
function getCurrentTotalSeconds() {
    if (!state.startTime) return state.accumulatedTime;

    const elapsedSeconds = Math.floor((Date.now() - state.startTime) / 1000);

    if (state.mode === 'up') {
        return state.accumulatedTime + elapsedSeconds;
    } else {
        const remaining = state.accumulatedTime - elapsedSeconds;
        return Math.max(0, remaining);
    }
}

function finalizeAccumulatedTime() {
    if (!state.startTime) return;

    const sessionElapsed = Math.floor((Date.now() - state.startTime) / 1000);
    if (state.mode === 'up') {
        state.accumulatedTime += sessionElapsed;
    } else {
        state.accumulatedTime = Math.max(0, state.accumulatedTime - sessionElapsed);
    }
    state.startTime = null;
}

function clearTimerInterval() {
    if (interval) {
        clearInterval(interval);
        interval = null;
    }
}

function startTimer() {
    if (state.mode === 'down' && state.accumulatedTime <= 0) {
        showToast("No time accumulated to count down from!");
        return;
    }

    if (!state.startTime) {
        state.startTime = Date.now();
    }
    state.isRunning = true;
    interval = setInterval(updateDisplay, CONSTANTS.UPDATE_INTERVAL);

    updateTimerUI(true);
    saveState();
}

function stopTimer() {
    finalizeAccumulatedTime();
    clearTimerInterval();
    state.isRunning = false;

    updateTimerUI(false);
    updateDisplay();
    saveState();
}

function resetTimer() {
    clearTimerInterval();

    state = {
        accumulatedTime: 0,
        startTime: null,
        isRunning: false,
        mode: state.mode // Keep current mode
    };

    updateTimerUI(false);
    updateDisplay();
    saveState();
}

// ============ UI UPDATES ============
function updateTimerUI(isRunning) {
    elements.startBtn.textContent = isRunning ? 'Pause Timer' : 'Start Timer';
    elements.display.classList.toggle('running', isRunning);
    elements.modeToggle.disabled = isRunning;
    elements.modeToggleContainer.classList.toggle('disabled', isRunning);
}

function updateTimerDisplay(timeStr) {
    elements.display.textContent = timeStr;
}

function updatePageTitle(timeStr) {
    const modeStr = state.mode === 'up' ? '↑' : '↓';
    const statusStr = state.isRunning ? '▶' : '⏸';
    document.title = `${statusStr} ${timeStr} ${modeStr} Simple Timer`;
}

function updateResetButton() {
    elements.resetBtn.disabled = (state.accumulatedTime === 0 && !state.isRunning);
}

function handleCountdownCompletion() {
    if (state.mode === 'down' && getCurrentTotalSeconds() === 0 && state.isRunning) {
        stopTimer();
    }
}

function updateDisplay() {
    const currentSeconds = getCurrentTotalSeconds();
    const timeStr = formatTime(currentSeconds);

    updateTimerDisplay(timeStr);
    updatePageTitle(timeStr);
    updateResetButton();
    handleCountdownCompletion();
}

function applyTheme() {
    document.body.classList.remove('theme-up', 'theme-down');
    document.body.classList.add(`theme-${state.mode}`);
}

// ============ RESET BUTTON HOLD LOGIC ============
function startHold() {
    elements.resetBtn.classList.add('holding');
    elements.resetBtn.textContent = 'Hold...';
    holdTimeout = setTimeout(() => {
        resetTimer();
        cancelHold();
    }, CONSTANTS.HOLD_DURATION);
}

function cancelHold() {
    elements.resetBtn.classList.remove('holding');
    elements.resetBtn.textContent = 'Reset Timer';
    if (holdTimeout) {
        clearTimeout(holdTimeout);
        holdTimeout = null;
    }
}

// ============ EVENT HANDLERS ============
function handleStartButtonClick() {
    if (state.isRunning) {
        stopTimer();
    } else {
        startTimer();
    }
}

function handleModeToggleChange(e) {
    if (state.isRunning) {
        e.preventDefault();
        elements.modeToggle.checked = (state.mode === 'down');
        showToast("Pause the timer before switching modes.");
        return;
    }

    state.mode = elements.modeToggle.checked ? 'down' : 'up';
    applyTheme();
    updateDisplay();
    saveState();
}

function setupEventListeners() {
    // Start/Pause button
    elements.startBtn.addEventListener('click', handleStartButtonClick);

    // Reset button (hold to reset)
    elements.resetBtn.addEventListener('mousedown', startHold);
    elements.resetBtn.addEventListener('mouseup', cancelHold);
    elements.resetBtn.addEventListener('mouseleave', cancelHold);
    elements.resetBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        startHold();
    });
    elements.resetBtn.addEventListener('touchend', cancelHold);

    // Mode toggle
    elements.modeToggle.addEventListener('change', handleModeToggleChange);

    // Save state on page unload
    window.addEventListener('beforeunload', saveState);
}

// ============ INITIALIZATION ============
function initializeApp() {
    // Load saved state
    loadState();

    // Set initial UI state
    elements.modeToggle.checked = (state.mode === 'down');
    applyTheme();
    updateDisplay();

    // Restore running state if valid
    if (state.isRunning && state.startTime) {
        startTimer();
    } else {
        // Force stop if inconsistent
        state.isRunning = false;
        state.startTime = null;
        saveState();
    }

    // Setup all event listeners
    setupEventListeners();
}

// Start the app
initializeApp();
