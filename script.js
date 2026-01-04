const ACCUMULATED_TIME_KEY = 'timer_accumulated_seconds';
const START_TIME_KEY = 'timer_start_timestamp';
const RUNNING_STATE_KEY = 'timer_running';

let accumulatedTime = parseInt(localStorage.getItem(ACCUMULATED_TIME_KEY)) || 0;
let startTime = parseInt(localStorage.getItem(START_TIME_KEY)) || null;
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
    if (!startTime) return accumulatedTime;
    const sessionSeconds = Math.floor((Date.now() - startTime) / 1000);
    return accumulatedTime + sessionSeconds;
}

function updateDisplay() {
    display.textContent = formatTime(getCurrentTotalSeconds());
}

function saveState() {
    localStorage.setItem(ACCUMULATED_TIME_KEY, accumulatedTime);
    localStorage.setItem(START_TIME_KEY, startTime || '');
    localStorage.setItem(RUNNING_STATE_KEY, interval !== null);
}

function startTimer() {
    if (!startTime) {
        startTime = Date.now();
    }
    interval = setInterval(updateDisplay, 100); // Update more frequently for smoother response, but logic is timestamp-based
    startBtn.textContent = 'Stop Timer';
    saveState();
}

function stopTimer() {
    if (startTime) {
        accumulatedTime += Math.floor((Date.now() - startTime) / 1000);
        startTime = null;
    }
    clearInterval(interval);
    interval = null;
    startBtn.textContent = 'Start Timer';
    updateDisplay();
    saveState();
}

startBtn.addEventListener('click', () => {
    if (interval) {
        stopTimer();
    } else {
        startTimer();
    }
});

resetBtn.addEventListener('click', () => {
    stopTimer();
    accumulatedTime = 0;
    startTime = null;
    updateDisplay();
    saveState();
});

// Initialize display
updateDisplay();

// Initialize based on saved running state
const wasRunning = localStorage.getItem(RUNNING_STATE_KEY) === 'true';
if (wasRunning && startTime) {
    startTimer();
} else if (wasRunning && !startTime) {
    // Edge case: state says running but no start time, treat as stopped
    localStorage.setItem(RUNNING_STATE_KEY, 'false');
}

// Save state when tab is closed or navigated away
window.addEventListener('beforeunload', saveState);
