import { create } from 'zustand';
import { TuringMachine } from '../logic/TuringMachine';
import { binaryIncrement } from '../logic/presets';
import type { Direction, StepResult, TuringMachineConfig } from '../logic/types';

interface TapeCell {
  index: number;
  symbol: string;
}

interface TuringStore {
  // Reactive state
  tape: TapeCell[];
  headPosition: number;
  currentState: string;
  log: StepResult[];
  isRunning: boolean;
  speed: number;
  config: TuringMachineConfig;
  stepCount: number;
  isHalted: boolean;
  tapeViewOffset: number;

  // Actions
  step: () => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  resetAll: () => void;
  setSpeed: (speed: number) => void;
  loadConfig: (config: TuringMachineConfig) => void;
  updateTapeCell: (index: number, symbol: string) => void;
  addState: (name: string) => void;
  removeState: (name: string) => void;
  updateTransition: (
    state: string,
    readSymbol: string,
    write: string,
    action: Direction,
    toState: string,
  ) => void;
  removeTransition: (state: string, readSymbol: string) => void;
  addSymbol: (symbol: string) => void;
  removeSymbol: (symbol: string) => void;
  setBlankSymbol: (symbol: string) => void;
  shiftTapeView: (delta: number) => void;
}

const TAPE_RADIUS = 10;

let machine = new TuringMachine(binaryIncrement);
let intervalId: ReturnType<typeof setInterval> | null = null;

function syncState(config: TuringMachineConfig, viewOffset = 0) {
  return {
    tape: machine.getTapeSlice(machine.headPosition + viewOffset, TAPE_RADIUS),
    headPosition: machine.headPosition,
    currentState: machine.currentState,
    stepCount: machine.stepCount,
    isHalted: machine.isHalted,
    config,
    tapeViewOffset: viewOffset,
  };
}

const emptyConfig: TuringMachineConfig = {
  name: 'New Machine',
  alphabet: ['_', '0', '1'],
  blankSymbol: '_',
  states: ['q0'],
  initialState: 'q0',
  initialTape: {},
  initialHeadIndex: 0,
  transitions: { q0: {} },
};

export const useTuringStore = create<TuringStore>((set, get) => ({
  tape: machine.getTapeSlice(machine.headPosition, TAPE_RADIUS),
  headPosition: machine.headPosition,
  currentState: machine.currentState,
  log: [],
  isRunning: false,
  speed: 300,
  config: binaryIncrement,
  stepCount: machine.stepCount,
  isHalted: machine.isHalted,
  tapeViewOffset: 0,

  step: () => {
    const result = machine.step();
    if (result) {
      set((s) => ({
        ...syncState(s.config),
        log: [...s.log, result],
      }));
    }
    if (machine.isHalted) {
      const state = get();
      if (state.isRunning) state.pause();
      set({ isHalted: true });
    }
  },

  play: () => {
    if (get().isHalted) return;
    set({ isRunning: true });
    const tick = () => get().step();
    intervalId = setInterval(tick, get().speed);
  },

  pause: () => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    set({ isRunning: false });
  },

  reset: () => {
    const { config } = get();
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    machine.reset(config);
    set({
      ...syncState(config),
      log: [],
      isRunning: false,
    });
  },

  resetAll: () => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    machine = new TuringMachine(emptyConfig);
    set({
      ...syncState(emptyConfig),
      log: [],
      isRunning: false,
    });
  },

  setSpeed: (speed: number) => {
    set({ speed });
    const { isRunning } = get();
    if (isRunning) {
      // Restart interval with new speed
      if (intervalId !== null) clearInterval(intervalId);
      intervalId = setInterval(() => get().step(), speed);
    }
  },

  loadConfig: (config: TuringMachineConfig) => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    machine = new TuringMachine(config);
    set({
      ...syncState(config),
      log: [],
      isRunning: false,
    });
  },

  updateTapeCell: (index: number, symbol: string) => {
    const { config } = get();
    machine.tape.set(index, symbol);
    // Also update config's initialTape
    const newConfig = {
      ...config,
      initialTape: { ...config.initialTape, [index]: symbol },
    };
    set({
      tape: machine.getTapeSlice(machine.headPosition, TAPE_RADIUS),
      config: newConfig,
    });
  },

  addState: (name: string) => {
    const { config } = get();
    if (config.states.includes(name)) return;
    const newConfig: TuringMachineConfig = {
      ...config,
      states: [...config.states, name],
      transitions: { ...config.transitions, [name]: {} },
    };
    set({ config: newConfig });
    // Update machine transitions
    machine.reset(newConfig);
    set(syncState(newConfig));
  },

  removeState: (name: string) => {
    const { config } = get();
    const newStates = config.states.filter((s) => s !== name);
    const newTransitions = { ...config.transitions };
    delete newTransitions[name];
    // Also remove any transitions pointing to this state
    for (const state of Object.keys(newTransitions)) {
      const stateT = { ...newTransitions[state] };
      for (const sym of Object.keys(stateT)) {
        if (stateT[sym].toState === name) {
          delete stateT[sym];
        }
      }
      newTransitions[state] = stateT;
    }
    const newConfig: TuringMachineConfig = {
      ...config,
      states: newStates,
      transitions: newTransitions,
    };
    machine.reset(newConfig);
    set({
      ...syncState(newConfig),
      config: newConfig,
      log: [],
      isRunning: false,
    });
  },

  updateTransition: (
    state: string,
    readSymbol: string,
    write: string,
    action: Direction,
    toState: string,
  ) => {
    const { config } = get();
    const newTransitions = { ...config.transitions };
    newTransitions[state] = {
      ...newTransitions[state],
      [readSymbol]: { read: readSymbol, write, action, toState },
    };
    const newConfig: TuringMachineConfig = {
      ...config,
      transitions: newTransitions,
    };
    machine.reset(newConfig);
    set({
      ...syncState(newConfig),
      config: newConfig,
      log: [],
    });
  },

  removeTransition: (state: string, readSymbol: string) => {
    const { config } = get();
    const newTransitions = { ...config.transitions };
    const stateT = { ...newTransitions[state] };
    delete stateT[readSymbol];
    newTransitions[state] = stateT;
    const newConfig: TuringMachineConfig = {
      ...config,
      transitions: newTransitions,
    };
    machine.reset(newConfig);
    set({
      ...syncState(newConfig),
      config: newConfig,
      log: [],
    });
  },

  addSymbol: (symbol: string) => {
    const { config } = get();
    if (config.alphabet.includes(symbol)) return;
    const newConfig: TuringMachineConfig = {
      ...config,
      alphabet: [...config.alphabet, symbol],
    };
    machine.reset(newConfig);
    set({
      ...syncState(newConfig),
      config: newConfig,
      log: [],
      isRunning: false,
    });
  },

  removeSymbol: (symbol: string) => {
    const { config } = get();
    if (config.alphabet.length <= 1) return;
    const newAlphabet = config.alphabet.filter((s) => s !== symbol);
    // Clean transitions that reference this symbol
    const newTransitions = { ...config.transitions };
    for (const state of Object.keys(newTransitions)) {
      const stateT = { ...newTransitions[state] };
      delete stateT[symbol];
      // Also remove transitions that write the removed symbol
      for (const sym of Object.keys(stateT)) {
        if (stateT[sym].write === symbol) {
          delete stateT[sym];
        }
      }
      newTransitions[state] = stateT;
    }
    // If blank symbol was removed, set new blank to last symbol
    const newBlank = newAlphabet.includes(config.blankSymbol)
      ? config.blankSymbol
      : newAlphabet[newAlphabet.length - 1];
    const newConfig: TuringMachineConfig = {
      ...config,
      alphabet: newAlphabet,
      blankSymbol: newBlank,
      transitions: newTransitions,
    };
    machine.reset(newConfig);
    set({
      ...syncState(newConfig),
      config: newConfig,
      log: [],
      isRunning: false,
    });
  },

  setBlankSymbol: (symbol: string) => {
    const { config } = get();
    if (!config.alphabet.includes(symbol)) return;
    const newConfig: TuringMachineConfig = {
      ...config,
      blankSymbol: symbol,
    };
    machine.reset(newConfig);
    set({
      ...syncState(newConfig),
      config: newConfig,
      log: [],
    });
  },

  shiftTapeView: (delta: number) => {
    const { tapeViewOffset } = get();
    const newOffset = tapeViewOffset + delta;
    set({
      tape: machine.getTapeSlice(machine.headPosition + newOffset, TAPE_RADIUS),
      tapeViewOffset: newOffset,
    });
  },
}));
