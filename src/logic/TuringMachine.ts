import type { TuringMachineConfig, StepResult } from './types';

export class TuringMachine {
  tape: Map<number, string>;
  headPosition: number;
  currentState: string;
  blankSymbol: string;
  stepCount: number;

  private transitions: TuringMachineConfig['transitions'];

  constructor(config: TuringMachineConfig) {
    this.tape = new Map();
    this.headPosition = 0;
    this.currentState = '';
    this.blankSymbol = '_';
    this.stepCount = 0;
    this.transitions = {};
    this.reset(config);
  }

  reset(config: TuringMachineConfig): void {
    this.tape = new Map();
    for (const [idx, symbol] of Object.entries(config.initialTape)) {
      this.tape.set(Number(idx), symbol);
    }
    this.headPosition = config.initialHeadIndex ?? 0;
    this.currentState = config.initialState;
    this.blankSymbol = config.blankSymbol;
    this.transitions = config.transitions;
    this.stepCount = 0;
  }

  get isHalted(): boolean {
    const stateTransitions = this.transitions[this.currentState];
    if (!stateTransitions) return true;
    const symbol = this.readHead();
    return !(symbol in stateTransitions);
  }

  readHead(): string {
    return this.tape.get(this.headPosition) ?? this.blankSymbol;
  }

  step(): StepResult | null {
    const stateTransitions = this.transitions[this.currentState];
    if (!stateTransitions) return null;

    const symbol = this.readHead();
    const transition = stateTransitions[symbol];
    if (!transition) return null;

    const result: StepResult = {
      step: this.stepCount + 1,
      fromState: this.currentState,
      readSymbol: symbol,
      writeSymbol: transition.write,
      direction: transition.action,
      toState: transition.toState,
    };

    // Write
    this.tape.set(this.headPosition, transition.write);

    // Move
    if (transition.action === 'L') this.headPosition--;
    else if (transition.action === 'R') this.headPosition++;

    // Change state
    this.currentState = transition.toState;
    this.stepCount++;

    return result;
  }

  getTapeSlice(center: number, radius: number): { index: number; symbol: string }[] {
    const cells: { index: number; symbol: string }[] = [];
    for (let i = center - radius; i <= center + radius; i++) {
      cells.push({
        index: i,
        symbol: this.tape.get(i) ?? this.blankSymbol,
      });
    }
    return cells;
  }
}
