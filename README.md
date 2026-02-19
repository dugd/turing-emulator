# Turing Machine Emulator

An interactive web app for visualizing and simulating Turing Machine execution.

## Features

- **Tape** — horizontally scrollable, virtually infinite tape; click any cell to edit its symbol before running
- **Transition Table** — add/remove states and symbols, edit rules inline; active rule is highlighted during execution
- **Controls** — Play/Pause, Step, Reset, and a speed slider
- **Execution Log** — records each step in `Step N: State [qX] → Read [A] → Write [B], Move [R] → New State [qY]` format
- **Import / Export** — save and load machine configurations as JSON; built-in presets (binary increment, infinite loop)

## How to run

```bash
# Install dependencies
npm install

# Start dev server (opens at http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm test
```

## Project structure

```
src/
  components/   # React UI components (Tape, TransitionTable, Controls, Log)
  logic/        # TuringMachine class and TypeScript types (no React dependency)
  store/        # Zustand global state
```
