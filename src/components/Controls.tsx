import { useTuringStore } from '../store/useTuringStore';

export function Controls() {
  const isRunning = useTuringStore((s) => s.isRunning);
  const isHalted = useTuringStore((s) => s.isHalted);
  const speed = useTuringStore((s) => s.speed);
  const stepCount = useTuringStore((s) => s.stepCount);
  const currentState = useTuringStore((s) => s.currentState);
  const step = useTuringStore((s) => s.step);
  const play = useTuringStore((s) => s.play);
  const pause = useTuringStore((s) => s.pause);
  const reset = useTuringStore((s) => s.reset);
  const resetAll = useTuringStore((s) => s.resetAll);
  const setSpeed = useTuringStore((s) => s.setSpeed);

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-800/50 rounded-lg">
      <button
        className={`px-4 py-2 rounded font-medium transition-colors ${
          isRunning
            ? 'bg-amber-600 hover:bg-amber-700 text-white'
            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
        } disabled:opacity-40 disabled:cursor-not-allowed`}
        onClick={isRunning ? pause : play}
        disabled={isHalted && !isRunning}
      >
        {isRunning ? 'Pause' : 'Start'}
      </button>

      <button
        className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        onClick={step}
        disabled={isRunning || isHalted}
      >
        Step
      </button>

      <button
        className="px-4 py-2 rounded bg-slate-600 hover:bg-slate-700 text-white font-medium transition-colors"
        onClick={reset}
      >
        Reset
      </button>

      <button
        className="px-4 py-2 rounded bg-red-700 hover:bg-red-800 text-white font-medium transition-colors"
        onClick={resetAll}
      >
        Reset All
      </button>

      <div className="flex items-center gap-2 ml-auto">
        <label className="text-sm text-slate-400">Speed:</label>
        <input
          type="range"
          min={50}
          max={2000}
          step={50}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-32 accent-blue-500"
        />
        <span className="text-sm text-slate-400 font-mono w-16">{speed}ms</span>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="text-slate-400">
          State: <span className="text-blue-400 font-mono">{currentState}</span>
        </span>
        <span className="text-slate-400">
          Steps: <span className="text-blue-400 font-mono">{stepCount}</span>
        </span>
        {isHalted && (
          <span className="px-2 py-1 rounded bg-red-900/50 text-red-400 text-xs font-medium">
            HALTED
          </span>
        )}
      </div>
    </div>
  );
}
