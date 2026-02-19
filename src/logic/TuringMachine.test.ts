import { describe, it, expect } from 'vitest';
import { TuringMachine } from './TuringMachine';
import { binaryIncrement, infiniteLoop } from './presets';

describe('TuringMachine', () => {
  it('binary increment: 1011 → 1100', () => {
    const tm = new TuringMachine(binaryIncrement);

    while (!tm.isHalted) {
      tm.step();
    }

    // 1011 (11 in decimal) → 1100 (12 in decimal)
    expect(tm.tape.get(0)).toBe('1');
    expect(tm.tape.get(1)).toBe('1');
    expect(tm.tape.get(2)).toBe('0');
    expect(tm.tape.get(3)).toBe('0');
    expect(tm.currentState).toBe('done');
  });

  it('detects halt when no transition exists', () => {
    const tm = new TuringMachine(binaryIncrement);

    while (!tm.isHalted) {
      tm.step();
    }

    expect(tm.isHalted).toBe(true);
    expect(tm.step()).toBeNull();
  });

  it('infinite loop does not halt after many steps', () => {
    const tm = new TuringMachine(infiniteLoop);

    for (let i = 0; i < 100; i++) {
      const result = tm.step();
      expect(result).not.toBeNull();
    }

    expect(tm.isHalted).toBe(false);
  });

  it('supports negative tape indices', () => {
    const tm = new TuringMachine({
      name: 'Left mover',
      alphabet: ['a', '_'],
      blankSymbol: '_',
      states: ['q0', 'halt'],
      initialState: 'q0',
      initialTape: { 0: 'a' },
      initialHeadIndex: 0,
      transitions: {
        q0: {
          'a': { read: 'a', write: 'a', action: 'L', toState: 'q0' },
          '_': { read: '_', write: 'a', action: 'N', toState: 'halt' },
        },
      },
    });

    tm.step(); // read 'a' at 0, move left to -1
    expect(tm.headPosition).toBe(-1);

    tm.step(); // read '_' at -1, write 'a', halt
    expect(tm.headPosition).toBe(-1);
    expect(tm.tape.get(-1)).toBe('a');
    expect(tm.isHalted).toBe(true);
  });

  it('getTapeSlice returns correct window', () => {
    const tm = new TuringMachine(binaryIncrement);
    const slice = tm.getTapeSlice(1, 2);

    expect(slice).toHaveLength(5);
    expect(slice[0]).toEqual({ index: -1, symbol: '_' });
    expect(slice[1]).toEqual({ index: 0, symbol: '1' });
    expect(slice[2]).toEqual({ index: 1, symbol: '0' });
    expect(slice[3]).toEqual({ index: 2, symbol: '1' });
    expect(slice[4]).toEqual({ index: 3, symbol: '1' });
  });

  it('reset restores initial state', () => {
    const tm = new TuringMachine(binaryIncrement);
    tm.step();
    tm.step();
    expect(tm.stepCount).toBe(2);

    tm.reset(binaryIncrement);
    expect(tm.stepCount).toBe(0);
    expect(tm.currentState).toBe('q0');
    expect(tm.headPosition).toBe(0);
  });
});
