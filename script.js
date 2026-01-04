const STORAGE_KEY = 'timer_seconds';
const STATE_KEY = 'timer_running';
let seconds = parseInt(localStorage.getItem(STORAGE_KEY)) || 0;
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

// Initialize display with saved time
display.textContent = formatTime(seconds);

function updateTimer() {
    seconds++;
    display.textContent = formatTime(seconds);
}

function saveTime() {
    localStorage.setItem(STORAGE_KEY, seconds);
    localStorage.setItem(STATE_KEY, interval !== null);
}

function startTimer() {
    interval = setInterval(updateTimer, 1000);
    startBtn.textContent = 'Stop Timer';
}

function stopTimer() {
    clearInterval(interval);
    interval = null;
    startBtn.textContent = 'Start Timer';
    saveTime();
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
    seconds = 0;
    display.textContent = formatTime(seconds);
    saveTime();
});

// Initialize based on saved running state
const wasRunning = localStorage.getItem(STATE_KEY) === 'true';
if (wasRunning) {
    startTimer();
}

// Save time when tab is closed or navigated away
window.addEventListener('beforeunload', saveTime);
