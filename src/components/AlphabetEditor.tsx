import { useState } from 'react';
import { useTuringStore } from '../store/useTuringStore';

export function AlphabetEditor() {
  const config = useTuringStore((s) => s.config);
  const isRunning = useTuringStore((s) => s.isRunning);
  const addSymbol = useTuringStore((s) => s.addSymbol);
  const removeSymbol = useTuringStore((s) => s.removeSymbol);
  const setBlankSymbol = useTuringStore((s) => s.setBlankSymbol);

  const [newSymbol, setNewSymbol] = useState('');

  const handleAdd = () => {
    const sym = newSymbol.trim();
    if (sym.length === 1 && !config.alphabet.includes(sym)) {
      addSymbol(sym);
      setNewSymbol('');
    }
  };

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide mb-3">
        Alphabet
      </h3>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        {config.alphabet.map((sym) => (
          <div
            key={sym}
            className={`flex items-center gap-1 px-2 py-1 rounded text-sm font-mono ${
              sym === config.blankSymbol
                ? 'bg-indigo-900/50 border border-indigo-500/50 text-indigo-300'
                : 'bg-slate-700 border border-slate-600 text-slate-200'
            }`}
          >
            <span>{sym}</span>
            {sym === config.blankSymbol && (
              <span className="text-xs text-indigo-400 ml-1">(blank)</span>
            )}
            {!isRunning && sym !== config.blankSymbol && (
              <button
                className="text-red-500 hover:text-red-400 ml-1 text-xs leading-none"
                onClick={() => removeSymbol(sym)}
                title={`Remove "${sym}"`}
              >
                x
              </button>
            )}
          </div>
        ))}
      </div>

      {!isRunning && (
        <div className="flex items-center gap-2">
          <input
            className="px-2 py-1 text-sm bg-slate-700 border border-slate-600 rounded text-slate-200 w-12 text-center font-mono placeholder-slate-500"
            placeholder="..."
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value.slice(-1))}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            maxLength={1}
          />
          <button
            className="px-2 py-1 text-sm bg-emerald-700 hover:bg-emerald-600 rounded text-white disabled:opacity-40"
            onClick={handleAdd}
            disabled={!newSymbol.trim() || config.alphabet.includes(newSymbol.trim())}
          >
            + Symbol
          </button>

          <div className="flex items-center gap-1 ml-4">
            <label className="text-xs text-slate-400">Blank:</label>
            <select
              className="px-2 py-1 text-sm bg-slate-700 border border-slate-600 rounded text-slate-200 font-mono"
              value={config.blankSymbol}
              onChange={(e) => setBlankSymbol(e.target.value)}
            >
              {config.alphabet.map((sym) => (
                <option key={sym} value={sym}>
                  {sym}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
