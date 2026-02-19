import { useState } from 'react';
import InfoTooltip from './InfoTooltip';
import { TERM_DEFINITIONS } from '../data/termDefinitions';

export default function TermsGlossary() {
  const [open, setOpen] = useState(false);

  const terms = [
    { key: 'benchmark', label: 'Benchmark' },
    { key: 'gap', label: 'Gap' },
    { key: 'theta', label: 'Theta' },
    { key: 'icc', label: 'ICC' },
    { key: 'difficulty', label: 'Difficulty' },
  ];

  return (
    <div className="inline-block">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-xs text-slate-500 hover:text-emerald-400 transition flex items-center gap-1"
        aria-expanded={open}
      >
        <span className="underline decoration-dashed">Key terms</span>
        <span>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="mt-2 p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-left max-w-xs">
          <p className="text-xs text-slate-400 mb-2">Hover over a term for definition:</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {terms.map(({ key, label }) => (
              <InfoTooltip key={key} term={label} definition={TERM_DEFINITIONS[key]}>
                <span className="cursor-help border-b border-dashed border-slate-500 text-slate-300 hover:text-emerald-400">
                  {label}
                </span>
              </InfoTooltip>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
