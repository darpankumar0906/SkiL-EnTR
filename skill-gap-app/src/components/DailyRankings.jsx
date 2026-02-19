import { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getTodayRankings } from '../utils/dailyScores';

export default function DailyRankings() {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const setAppStep = useAppStore((s) => s.setAppStep);
  const companyPortal = useAppStore((s) => s.companyPortal);
  const fromApplicantPortal = companyPortal === 'applicant';

  useEffect(() => {
    getTodayRankings().then((list) => {
      setRankings(list);
      setLoading(false);
    });
  }, []);

  const handleBack = () => setAppStep(null);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Leaderboard</h1>
            <p className="text-slate-500 text-sm">{today}</p>
          </div>
          <button
            onClick={handleBack}
            className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition"
          >
            ← {fromApplicantPortal ? 'Back to Portal' : 'Back'}
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400 text-center py-12">Loading rankings...</p>
        ) : rankings.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-8 text-center">
            <p className="text-slate-400 mb-4">No scores yet today. Be the first!</p>
            <button
              onClick={() => setAppStep('dailyAssessment')}
              className="rounded-xl bg-amber-600 px-6 py-3 font-medium text-white hover:bg-amber-500"
            >
              Take Daily Assessment
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {rankings.map((entry, idx) => (
              <div
                key={entry.id ?? idx}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                  idx === 0 ? 'border-amber-500/50 bg-amber-500/10' :
                  idx === 1 ? 'border-slate-400/50 bg-slate-400/5' :
                  idx === 2 ? 'border-amber-700/50 bg-amber-700/5' :
                  'border-slate-700 bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`text-xl font-bold w-8 ${
                    idx === 0 ? 'text-amber-400' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-amber-600' : 'text-slate-500'
                  }`}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`}
                  </span>
                  <span className="font-medium text-slate-200">{entry.userName ?? 'Anonymous'}</span>
                </div>
                <span className="font-bold text-emerald-400">{entry.score}%</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
