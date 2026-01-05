const STATE_STORAGE_KEY = 'timer_app_state';

let state = {
    accumulatedTime: 0,
    startTime: null,
    isRunning: false
};

// Load initial state from localStorage
const savedState = localStorage.getItem(STATE_STORAGE_KEY);
if (savedState) {
    try {
        const parsedState = JSON.parse(savedState);
        state = { ...state, ...parsedState };
        // Ensure numbers are numbers and null is null
        state.accumulatedTime = parseInt(state.accumulatedTime) || 0;
        state.startTime = state.startTime ? parseInt(state.startTime) : null;
    } catch (e) {
        console.error('Failed to parse saved state', e);
    }
}

let interval = null;

const display = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');

function formatTime(s) {
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    return [
        hrs.toString().padStart(2, '0'),
        mins.toString().padStart(2, '0'),
        secs.toString().padStart(2, '0')
    ].join(':');
}

function getCurrentTotalSeconds() {
    if (!state.startTime) return state.accumulatedTime;
    const sessionSeconds = Math.floor((Date.now() - state.startTime) / 1000);
    return state.accumulatedTime + sessionSeconds;
}

function updateDisplay() {
    display.textContent = formatTime(getCurrentTotalSeconds());
}

function saveState() {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
}

function startTimer() {
    if (!state.startTime) {
        state.startTime = Date.now();
    }
    state.isRunning = true;
    interval = setInterval(updateDisplay, 100);
    startBtn.textContent = 'Stop Timer';
    saveState();
}

function stopTimer() {
    if (state.startTime) {
        state.accumulatedTime += Math.floor((Date.now() - state.startTime) / 1000);
        state.startTime = null;
    }
    state.isRunning = false;
    if (interval) {
        clearInterval(interval);
        interval = null;
    }
    startBtn.textContent = 'Start Timer';
    updateDisplay();
    saveState();
}

startBtn.addEventListener('click', () => {
    if (state.isRunning) {
        stopTimer();
    } else {
        startTimer();
    }
});

resetBtn.addEventListener('click', () => {
    if (interval) {
        clearInterval(interval);
        interval = null;
    }
    state = {
        accumulatedTime: 0,
        startTime: null,
        isRunning: false
    };
    startBtn.textContent = 'Start Timer';
    updateDisplay();
    saveState();
});

// Initialize display
updateDisplay();

// Initialize based on saved running state
if (state.isRunning && state.startTime) {
    startTimer();
} else {
    // Force stop if inconsistent
    state.isRunning = false;
    state.startTime = null;
    saveState();
}

// Save state when tab is closed or navigated away
window.addEventListener('beforeunload', saveState);
