const STATE_STORAGE_KEY = 'timer_app_state';

let state = {
    accumulatedTime: 0,
    startTime: null,
    isRunning: false,
    mode: 'up' // 'up' or 'down'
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
const modeToggle = document.getElementById('mode-toggle-checkbox');

function applyTheme() {
    document.body.classList.remove('theme-up', 'theme-down');
    if (state.mode === 'up') {
        document.body.classList.add('theme-up');
    } else {
        document.body.classList.add('theme-down');
    }
}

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
    
    const elapsedSeconds = Math.floor((Date.now() - state.startTime) / 1000);
    
    if (state.mode === 'up') {
        return state.accumulatedTime + elapsedSeconds;
    } else {
        const remaining = state.accumulatedTime - elapsedSeconds;
        return Math.max(0, remaining);
    }
}

function updateDisplay() {
    const currentSeconds = getCurrentTotalSeconds();
    display.textContent = formatTime(currentSeconds);
    
    // Auto-stop if we reach 0 in countdown mode
    if (state.mode === 'down' && currentSeconds === 0 && state.isRunning) {
        stopTimer();
    }
}

function saveState() {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
}

function startTimer() {
    if (state.mode === 'down' && state.accumulatedTime <= 0) {
        alert("No time accumulated to count down from!");
        return;
    }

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
        const sessionElapsed = Math.floor((Date.now() - state.startTime) / 1000);
        if (state.mode === 'up') {
            state.accumulatedTime += sessionElapsed;
        } else {
            state.accumulatedTime = Math.max(0, state.accumulatedTime - sessionElapsed);
        }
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

let holdTimeout = null;

function resetTimer() {
    if (interval) {
        clearInterval(interval);
        interval = null;
    }
    state = {
        accumulatedTime: 0,
        startTime: null,
        isRunning: false,
        mode: state.mode // Keep current mode
    };
    startBtn.textContent = 'Start Timer';
    updateDisplay();
    saveState();
}

function startHold() {
    resetBtn.classList.add('holding');
    resetBtn.textContent = 'Hold...';
    holdTimeout = setTimeout(() => {
        resetTimer();
        cancelHold();
    }, 1500);
}

function cancelHold() {
    resetBtn.classList.remove('holding');
    resetBtn.textContent = 'Reset Timer';
    if (holdTimeout) {
        clearTimeout(holdTimeout);
        holdTimeout = null;
    }
}

resetBtn.addEventListener('mousedown', startHold);
resetBtn.addEventListener('mouseup', cancelHold);
resetBtn.addEventListener('mouseleave', cancelHold);
resetBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startHold();
});
resetBtn.addEventListener('touchend', cancelHold);

modeToggle.addEventListener('change', (e) => {
    if (state.isRunning) {
        // Prevent toggle while running
        e.preventDefault();
        modeToggle.checked = (state.mode === 'down');
        alert("Stop the timer before switching modes.");
        return;
    }
    
    state.mode = modeToggle.checked ? 'down' : 'up';
    applyTheme();
    updateDisplay();
    saveState();
});

// Initialize UI
modeToggle.checked = (state.mode === 'down');
applyTheme();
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
