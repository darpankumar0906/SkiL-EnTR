import { useEffect, useState } from 'react';
import { useDailyStore } from '../store/useDailyStore';
import { useAppStore } from '../store/useAppStore';
import { saveDailyScore } from '../utils/dailyScores';

export default function DailyResults() {
  const [saved, setSaved] = useState(false);
  const { dailyAnsweredQuestions, getDailyScore, resetDaily } = useDailyStore();
  const setAppStep = useAppStore((s) => s.setAppStep);
  const companyPortal = useAppStore((s) => s.companyPortal);
  const fromApplicantPortal = companyPortal === 'applicant';
  const currentUser = useAppStore((s) => s.currentUser);

  const { correct, total, pct } = getDailyScore();

  useEffect(() => {
    if (saved) return;
    const save = async () => {
      await saveDailyScore({
        userId: currentUser?.uid ?? 'anon',
        userName: currentUser?.name ?? 'Anonymous',
        score: pct,
        total,
      });
      setSaved(true);
    };
    save();
  }, [saved, currentUser, pct, total]);

  const handleViewRankings = () => setAppStep('dailyRankings');
  const handleBack = () => {
    resetDaily();
    setAppStep(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-xl mx-auto">
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-8 text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-100 mb-2">Daily Assessment Complete!</h1>
          <p className="text-4xl font-bold text-emerald-400 mb-2">{pct}%</p>
          <p className="text-slate-400">
            {correct} out of {total} correct
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleViewRankings}
            className="w-full rounded-xl bg-amber-600 px-6 py-4 font-semibold text-white hover:bg-amber-500 transition"
          >
            🏆 View Daily Rankings
          </button>
          <button
            onClick={handleBack}
            className="w-full rounded-xl border border-slate-600 px-6 py-4 font-medium text-slate-300 hover:bg-slate-800 transition"
          >
            ← {fromApplicantPortal ? 'Back to Applicant Portal' : 'Back to Home'}
          </button>
        </div>

        <div className="mt-8 rounded-xl border border-slate-700 bg-slate-800/50 p-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">Review your answers</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {dailyAnsweredQuestions.map((a, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-3 text-left text-sm ${
                  a.correct ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'
                }`}
              >
                <p className="font-medium text-slate-200 truncate">Q{idx + 1}: {a.text}</p>
                <p className="text-slate-400 mt-1">
                  {a.timedOut ? 'Timed out' : (
                    <>Your answer: <span className={a.correct ? 'text-emerald-400' : 'text-rose-400'}>
                      {a.options?.[a.selectedIndex] ?? '—'}
                    </span></>
                  )}
                </p>
                {!a.correct && a.options?.[a.correctIndex] && (
                  <p className="text-slate-500 text-xs mt-1">Correct: {a.options[a.correctIndex]}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
