import { memo, useState } from 'react';

interface TapeCellProps {
  index: number;
  symbol: string;
  isHead: boolean;
  isRunning: boolean;
  onEdit: (index: number, symbol: string) => void;
}

export const TapeCell = memo(function TapeCell({
  index,
  symbol,
  isHead,
  isRunning,
  onEdit,
}: TapeCellProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(symbol);

  const handleClick = () => {
    if (!isRunning) {
      setEditing(true);
      setValue(symbol);
    }
  };

  const handleBlur = () => {
    setEditing(false);
    if (value !== symbol) {
      onEdit(index, value || '_');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className={`
          w-12 h-12 flex items-center justify-center border-2 text-lg font-mono cursor-pointer
          transition-all duration-150
          ${isHead
            ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300 scale-110 shadow-lg shadow-yellow-400/30'
            : 'border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-500'
          }
        `}
        onClick={handleClick}
      >
        {editing ? (
          <input
            className="w-8 h-8 bg-transparent text-center text-lg font-mono outline-none text-yellow-300"
            value={value}
            onChange={(e) => setValue(e.target.value.slice(-1))}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            autoFocus
            maxLength={1}
          />
        ) : (
          symbol
        )}
      </div>
      <span className="text-xs text-slate-500 mt-1">{index}</span>
    </div>
  );
});
