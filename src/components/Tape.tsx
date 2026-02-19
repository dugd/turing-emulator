import { useCallback, useEffect, useRef } from 'react';
import { useTuringStore } from '../store/useTuringStore';
import { TapeCell } from './TapeCell';

export function Tape() {
  const tape = useTuringStore((s) => s.tape);
  const headPosition = useTuringStore((s) => s.headPosition);
  const isRunning = useTuringStore((s) => s.isRunning);
  const tapeViewOffset = useTuringStore((s) => s.tapeViewOffset);
  const updateTapeCell = useTuringStore((s) => s.updateTapeCell);
  const shiftTapeView = useTuringStore((s) => s.shiftTapeView);
  const headRef = useRef<HTMLDivElement>(null);

  const scrollToHead = useCallback(() => {
    headRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, []);

  useEffect(() => {
    scrollToHead();
  }, [headPosition, scrollToHead]);

  useEffect(() => {
    const handleResize = () => {
      requestAnimationFrame(scrollToHead);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [scrollToHead]);

  const centerOnHead = () => {
    if (tapeViewOffset !== 0) shiftTapeView(-tapeViewOffset);
  };

  return (
    <div className="w-full py-4 px-2">
      <div className="flex items-center gap-2">
        {/* Left arrow */}
        <button
          className="shrink-0 w-10 h-10 flex items-center justify-center rounded bg-slate-700 hover:bg-slate-600 text-slate-300 text-lg transition-colors"
          onClick={() => shiftTapeView(-5)}
          title="Scroll tape left"
        >
          &larr;
        </button>

        {/* Tape cells */}
        <div className="flex-1 overflow-x-hidden">
          <div className="flex items-center gap-1 justify-center min-w-max">
            {tape.map((cell) => (
              <div key={cell.index} ref={cell.index === headPosition ? headRef : undefined}>
                <TapeCell
                  index={cell.index}
                  symbol={cell.symbol}
                  isHead={cell.index === headPosition}
                  isRunning={isRunning}
                  onEdit={updateTapeCell}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right arrow */}
        <button
          className="shrink-0 w-10 h-10 flex items-center justify-center rounded bg-slate-700 hover:bg-slate-600 text-slate-300 text-lg transition-colors"
          onClick={() => shiftTapeView(5)}
          title="Scroll tape right"
        >
          &rarr;
        </button>
      </div>

      <div className="text-center mt-2 text-sm text-slate-400 flex items-center justify-center gap-3">
        <span>
          Head Position: <span className="text-yellow-400 font-mono">{headPosition}</span>
        </span>
        {tapeViewOffset !== 0 && (
          <button
            className="text-xs px-2 py-0.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 transition-colors"
            onClick={centerOnHead}
          >
            Center on Head
          </button>
        )}
      </div>
    </div>
  );
}
