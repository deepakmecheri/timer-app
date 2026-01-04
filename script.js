let seconds = 0;
let interval = null;
const display = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');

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

function updateTimer() {
    seconds++;
    display.textContent = formatTime(seconds);
}

startBtn.addEventListener('click', () => {
    if (interval) {
        clearInterval(interval);
        interval = null;
        startBtn.textContent = 'Start Timer';
    } else {
        interval = setInterval(updateTimer, 1000);
        startBtn.textContent = 'Stop Timer';
    }
});
