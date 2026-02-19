import { useRef } from 'react';
import { useTuringStore } from '../store/useTuringStore';
import { presets } from '../logic/presets';
import type { TuringMachineConfig } from '../logic/types';

export function ImportExport() {
  const config = useTuringStore((s) => s.config);
  const loadConfig = useTuringStore((s) => s.loadConfig);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = JSON.stringify(config, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.name.replace(/\s+/g, '_').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as TuringMachineConfig;
        if (parsed.alphabet && parsed.states && parsed.transitions) {
          loadConfig(parsed);
        } else {
          alert('Invalid Turing Machine config file.');
        }
      } catch {
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be re-imported
    e.target.value = '';
  };

  const handlePreset = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const idx = Number(e.target.value);
    if (!isNaN(idx) && presets[idx]) {
      loadConfig(presets[idx]);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        className="px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200"
        onChange={handlePreset}
        value=""
      >
        <option value="" disabled>
          Load Preset...
        </option>
        {presets.map((p, i) => (
          <option key={p.name} value={i}>
            {p.name}
          </option>
        ))}
      </select>

      <button
        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded text-sm text-white transition-colors"
        onClick={handleExport}
      >
        Export JSON
      </button>

      <button
        className="px-3 py-1.5 bg-slate-600 hover:bg-slate-700 rounded text-sm text-white transition-colors"
        onClick={() => fileInputRef.current?.click()}
      >
        Import JSON
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImport}
      />

      <span className="text-sm text-slate-400 ml-auto">
        Config: <span className="text-slate-200 font-medium">{config.name}</span>
      </span>
    </div>
  );
}
