import type { TuringMachineConfig } from './types';

export const binaryIncrement: TuringMachineConfig = {
  name: 'Binary Increment',
  alphabet: ['_', '0', '1'],
  blankSymbol: '_',
  states: ['q0', 'carry', 'done'],
  initialState: 'q0',
  initialTape: { 0: '1', 1: '0', 2: '1', 3: '1' },
  initialHeadIndex: 0,
  transitions: {
    // q0: scan right to find end of number
    q0: {
      '0': { read: '0', write: '0', action: 'R', toState: 'q0' },
      '1': { read: '1', write: '1', action: 'R', toState: 'q0' },
      '_': { read: '_', write: '_', action: 'L', toState: 'carry' },
    },
    // carry: add 1, propagate carry leftward
    carry: {
      '0': { read: '0', write: '1', action: 'L', toState: 'done' },
      '1': { read: '1', write: '0', action: 'L', toState: 'carry' },
      '_': { read: '_', write: '1', action: 'L', toState: 'done' },
    },
    // done: halt (no transitions = halted)
  },
};

export const infiniteLoop: TuringMachineConfig = {
  name: 'Infinite Loop',
  alphabet: ['_', '0', '1'],
  blankSymbol: '_',
  states: ['q0'],
  initialState: 'q0',
  initialTape: { 0: '0', 1: '1', 2: '0' },
  initialHeadIndex: 0,
  transitions: {
    q0: {
      '0': { read: '0', write: '0', action: 'R', toState: 'q0' },
      '1': { read: '1', write: '1', action: 'R', toState: 'q0' },
      '_': { read: '_', write: '_', action: 'L', toState: 'q0' },
    },
  },
};

export const presets: TuringMachineConfig[] = [binaryIncrement, infiniteLoop];
