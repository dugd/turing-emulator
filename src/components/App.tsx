import { Tape } from './Tape';
import { Controls } from './Controls';
import { TransitionTable } from './TransitionTable';
import { AlphabetEditor } from './AlphabetEditor';
import { Log } from './Log';
import { ImportExport } from './ImportExport';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4 md:p-6">
      <header className="max-w-6xl mx-auto mb-6">
        <h1 className="text-2xl font-bold text-white mb-4">
          Turing Machine Emulator
        </h1>
        <ImportExport />
      </header>

      <main className="max-w-6xl mx-auto space-y-6">
        {/* Tape */}
        <section className="bg-slate-800/50 rounded-lg p-4">
          <Tape />
        </section>

        {/* Controls */}
        <section>
          <Controls />
        </section>

        {/* Alphabet Editor */}
        <section className="bg-slate-800/50 rounded-lg p-4">
          <AlphabetEditor />
        </section>

        {/* Transition Table & Log side by side */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800/50 rounded-lg p-4">
            <TransitionTable />
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4">
            <Log />
          </div>
        </section>
      </main>
    </div>
  );
}
