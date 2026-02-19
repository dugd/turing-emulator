import { useEffect, useRef } from 'react';
import { useTuringStore } from '../store/useTuringStore';

export function Log() {
  const log = useTuringStore((s) => s.log);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 60;
    if (isNearBottom) {
      container.scrollTop = scrollHeight;
    }
  }, [log.length]);

  return (
    <div className="flex flex-col h-full">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide mb-2">
        Execution Log
      </h3>
      <div ref={scrollRef} className="flex-1 overflow-y-auto bg-slate-900/50 rounded p-3 font-mono text-xs space-y-1 min-h-[200px] max-h-[400px]">
        {log.length === 0 && (
          <span className="text-slate-600">No steps executed yet.</span>
        )}
        {log.map((entry) => (
          <div key={entry.step} className="text-slate-400">
            <span className="text-slate-500">Step {entry.step}:</span>{' '}
            State [<span className="text-blue-400">{entry.fromState}</span>]{' '}
            → Read [<span className="text-emerald-400">{entry.readSymbol}</span>]{' '}
            → Write [<span className="text-amber-400">{entry.writeSymbol}</span>],{' '}
            Move [<span className="text-purple-400">{entry.direction}</span>]{' '}
            → New State [<span className="text-blue-400">{entry.toState}</span>]
          </div>
        ))}
      </div>
    </div>
  );
}
