# Simple Timer App

A modern, robust, and drift-free timer application featuring dual modes (Count Up and Count Down) with persistent state and dynamic theming.

## Features

- **Drift-Free Accuracy:** Logic is based on system timestamps rather than `setInterval` increments, ensuring accuracy even during browser throttling or system lag.
- **Dual Modes:**
  - **Count Up:** Standard stopwatch functionality.
  - **Count Down:** Subtracts time from the current accumulated total.
- **Dynamic Theming:** High-quality UI that switches between an **Emerald** theme (Count Up) and an **Amber** theme (Count Down).
- **Persistent State:** Saves your accumulated time, current mode, and running state to `localStorage`. The timer resumes exactly where it left off, even after a page refresh.
- **Hold to Reset:** Safety mechanism to prevent accidental data loss—users must hold the reset button for 1.5 seconds to clear their time.
- **Modern UI:** Built with a dark-mode aesthetic using Inter and JetBrains Mono fonts.

## How to Use

1. **Start/Stop:** Click "Start Timer" to begin tracking time. Total time is calculated automatically based on the mode.
2. **Switching Modes:** Use the sliding toggle at the top to switch between **Up** and **Down**. Note that you must stop the timer before switching modes.
3. **Reset:** To clear all accumulated time, press and hold the "Reset Timer" button. A red progress bar will fill the button; once complete, the timer will reset.

## Tech Stack

- **HTML5:** Semantic structure.
- **CSS3:** Custom properties (CSS variables), Flexbox, and smooth transitions.
- **JavaScript (Vanilla):** Modern ES6+ logic, LocalStorage API, and timestamp-based calculation.

## Local Development

Simply open `index.html` in any modern web browser to run the application locally.

```bash
# Clone the repository (if applicable)
git clone <repository-url>

# Open in browser
open index.html
```
