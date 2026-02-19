export type Direction = 'L' | 'R' | 'N';

export interface Transition {
  read: string;
  toState: string;
  write: string;
  action: Direction;
}

export interface TuringMachineConfig {
  name: string;
  alphabet: string[];
  blankSymbol: string;
  states: string[];
  initialState: string;
  initialTape: { [index: number]: string };
  initialHeadIndex?: number;
  transitions: {
    [stateName: string]: {
      [readSymbol: string]: Transition;
    };
  };
}

export interface StepResult {
  step: number;
  fromState: string;
  readSymbol: string;
  writeSymbol: string;
  direction: Direction;
  toState: string;
}
