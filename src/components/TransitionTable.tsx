import { useState } from 'react';
import { useTuringStore } from '../store/useTuringStore';
import type { Direction } from '../logic/types';

export function TransitionTable() {
  const config = useTuringStore((s) => s.config);
  const currentState = useTuringStore((s) => s.currentState);
  const isRunning = useTuringStore((s) => s.isRunning);
  const headPosition = useTuringStore((s) => s.headPosition);
  const tape = useTuringStore((s) => s.tape);
  const updateTransition = useTuringStore((s) => s.updateTransition);
  const removeTransition = useTuringStore((s) => s.removeTransition);
  const addState = useTuringStore((s) => s.addState);
  const removeState = useTuringStore((s) => s.removeState);

  const [newStateName, setNewStateName] = useState('');
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editWrite, setEditWrite] = useState('');
  const [editAction, setEditAction] = useState<Direction>('R');
  const [editToState, setEditToState] = useState('');

  const { states, alphabet, transitions } = config;

  // Find the symbol the head is currently reading
  const currentReadSymbol = tape.find((c) => c.index === headPosition)?.symbol ?? config.blankSymbol;

  const startEdit = (state: string, symbol: string) => {
    if (isRunning) return;
    const t = transitions[state]?.[symbol];
    setEditingCell(`${state}-${symbol}`);
    setEditWrite(t?.write ?? symbol);
    setEditAction(t?.action ?? 'R');
    setEditToState(t?.toState ?? states[0] ?? '');
  };

  const saveEdit = (state: string, symbol: string) => {
    if (editWrite && editToState) {
      updateTransition(state, symbol, editWrite, editAction, editToState);
    }
    setEditingCell(null);
  };

  const handleAddState = () => {
    const name = newStateName.trim();
    if (name && !states.includes(name)) {
      addState(name);
      setNewStateName('');
    }
  };

  return (
    <div className="overflow-auto">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
          Transition Table
        </h3>
        {!isRunning && (
          <div className="flex items-center gap-1 ml-auto">
            <input
              className="px-2 py-1 text-sm bg-slate-700 border border-slate-600 rounded text-slate-200 w-20 placeholder-slate-500"
              placeholder="q..."
              value={newStateName}
              onChange={(e) => setNewStateName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddState()}
            />
            <button
              className="px-2 py-1 text-sm bg-emerald-700 hover:bg-emerald-600 rounded text-white"
              onClick={handleAddState}
            >
              + State
            </button>
          </div>
        )}
      </div>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr>
            <th className="p-2 text-left text-slate-400 border-b border-slate-700">State</th>
            {alphabet.map((sym) => (
              <th key={sym} className="p-2 text-center text-slate-400 border-b border-slate-700 font-mono">
                {sym === config.blankSymbol ? `${sym} (blank)` : sym}
              </th>
            ))}
            {!isRunning && (
              <th className="p-2 text-center text-slate-400 border-b border-slate-700 w-10"></th>
            )}
          </tr>
        </thead>
        <tbody>
          {states.map((state) => (
            <tr key={state}>
              <td className="p-2 font-mono text-blue-400 border-b border-slate-700/50">
                {state}
              </td>
              {alphabet.map((symbol) => {
                const t = transitions[state]?.[symbol];
                const isActive = currentState === state && currentReadSymbol === symbol;
                const cellKey = `${state}-${symbol}`;
                const isEditing = editingCell === cellKey;

                return (
                  <td
                    key={cellKey}
                    className={`p-2 text-center border-b border-slate-700/50 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-yellow-400/20 border-yellow-400/50'
                        : 'hover:bg-slate-700/50'
                    }`}
                    onClick={() => !isEditing && startEdit(state, symbol)}
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-1 justify-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          className="w-8 px-1 py-0.5 bg-slate-700 border border-slate-500 rounded text-center font-mono text-white"
                          value={editWrite}
                          onChange={(e) => setEditWrite(e.target.value.slice(-1))}
                          maxLength={1}
                          title="Write symbol"
                        />
                        <select
                          className="px-1 py-0.5 bg-slate-700 border border-slate-500 rounded text-white text-xs"
                          value={editAction}
                          onChange={(e) => setEditAction(e.target.value as Direction)}
                        >
                          <option value="L">L</option>
                          <option value="R">R</option>
                          <option value="N">N</option>
                        </select>
                        <select
                          className="px-1 py-0.5 bg-slate-700 border border-slate-500 rounded text-white text-xs"
                          value={editToState}
                          onChange={(e) => setEditToState(e.target.value)}
                        >
                          {states.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button
                          className="px-1 py-0.5 bg-emerald-700 rounded text-white text-xs"
                          onClick={() => saveEdit(state, symbol)}
                        >
                          OK
                        </button>
                        {t && (
                          <button
                            className="px-1 py-0.5 bg-red-800 rounded text-white text-xs"
                            onClick={() => { removeTransition(state, symbol); setEditingCell(null); }}
                          >
                            X
                          </button>
                        )}
                      </div>
                    ) : t ? (
                      <span className="font-mono text-xs">
                        <span className="text-emerald-400">{t.write}</span>
                        {' '}
                        <span className="text-amber-400">{t.action}</span>
                        {' '}
                        <span className="text-blue-400">{t.toState}</span>
                      </span>
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>
                );
              })}
              {!isRunning && (
                <td className="p-2 text-center border-b border-slate-700/50">
                  <button
                    className="text-red-500 hover:text-red-400 text-xs"
                    onClick={() => removeState(state)}
                    title={`Remove ${state}`}
                  >
                    X
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
