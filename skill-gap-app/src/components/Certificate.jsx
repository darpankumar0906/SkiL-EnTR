import { useRef } from 'react';
import { ROLES } from '../data/questions';
import { useQuizStore } from '../store/useQuizStore';

export default function Certificate() {
  const certRef = useRef(null);
  const { userName, selectedRole, goHome } = useQuizStore();
  const role = ROLES.find((r) => r.id === selectedRole);
  const displayName = userName?.trim() || 'Learner';
  const roleName = role?.name ?? 'Professional';
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col items-center">
      <div className="max-w-2xl w-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-100">Your Certificate</h1>
          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition"
            >
              Print
            </button>
            <button
              onClick={handleDownload}
              className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-500 transition"
            >
              Download / Save as PDF
            </button>
            <button onClick={goHome} className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition">
              Start Over
            </button>
          </div>
        </div>

        <div
          ref={certRef}
          data-print-cert
          className="bg-white text-slate-900 rounded-2xl p-12 shadow-xl print:shadow-none print:rounded-none"
          style={{ minHeight: '420px' }}
        >
          <div className="border-2 border-amber-600 rounded-xl p-10 text-center h-full flex flex-col justify-center">
            <p className="text-amber-600 font-semibold tracking-wider text-sm uppercase mb-4">Certificate of Expertise</p>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Expert in {roleName}</h2>
            <p className="text-xl text-slate-700 mb-6">This certifies that</p>
            <p className="text-4xl font-bold text-amber-700 mb-6 border-b-2 border-amber-600 pb-4 inline-block">{displayName}</p>
            <p className="text-slate-600">has successfully completed the Pro Assessment with a score of 85% or above and is recognized as an expert in this field.</p>
            <p className="text-slate-500 text-sm mt-8">{date}</p>
            <div className="mt-6 flex justify-center gap-4">
              <span className="text-amber-600 font-serif text-2xl">★</span>
              <span className="text-slate-400">AI Skill Gap Identifier</span>
              <span className="text-amber-600 font-serif text-2xl">★</span>
            </div>
          </div>
        </div>

        <p className="text-slate-500 text-sm text-center mt-4">
          Use Print (Ctrl+P / Cmd+P) and choose &quot;Save as PDF&quot; to download.
        </p>
      </div>
    </div>
  );
}
