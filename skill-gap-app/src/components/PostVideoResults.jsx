import { useMemo, useState } from 'react';
import { ROLES } from '../data/questions';
import { BENCHMARKS, CATEGORY_LABELS } from '../data/benchmarks';
import { useQuizStore } from '../store/useQuizStore';
import { computeCategoryScores, computeOverallScore, computeGapAnalysis } from '../utils/adaptiveQuiz';

export default function PostVideoResults() {
  const { selectedRole, weakCategories, postVideoAnsweredQuestions, goToCertificate, goHome } = useQuizStore();
  const role = ROLES.find((r) => r.id === selectedRole);
  const benchmarks = BENCHMARKS[selectedRole] ?? {};

  const { scores, overallScore } = useMemo(() => {
    const s = computeCategoryScores(postVideoAnsweredQuestions, weakCategories);
    const overall = computeOverallScore(s);
    return { scores: s, overallScore: overall };
  }, [postVideoAnsweredQuestions, weakCategories]);

  const passed = overallScore >= 85;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Re-Assessment Results</h1>
            <p className="text-slate-400">Target role: {role?.name}</p>
          </div>
          <button onClick={goHome} className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition">
            Start Over
          </button>
        </div>

        <div className={`rounded-xl border p-6 mb-8 ${passed ? 'border-amber-500/50 bg-amber-500/10' : 'border-rose-500/50 bg-rose-500/10'}`}>
          <h2 className="text-xl font-semibold text-slate-100 mb-2">Your Score: {overallScore}%</h2>
          {passed ? (
            <p className="text-amber-400">You passed! You now qualify for the Expert Certificate.</p>
          ) : (
            <p className="text-rose-400">Keep practicing. You need ≥85% to earn the certificate. Try the videos again or the main roadmap.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-slate-100">Score by Category</h2>
          <div className="space-y-3">
            {Object.entries(scores).map(([cat, score]) => (
              <div key={cat} className="flex items-center justify-between">
                <span className="text-slate-300">{CATEGORY_LABELS[cat] || cat}</span>
                <span className={score >= (benchmarks[cat] ?? 70) ? 'text-emerald-400' : 'text-rose-400'}>{score}%</span>
              </div>
            ))}
          </div>
        </div>

        <AnswerReview answeredQuestions={postVideoAnsweredQuestions} />

        {passed && (
          <button
            onClick={goToCertificate}
            className="w-full rounded-xl bg-amber-600 px-6 py-4 font-semibold text-white hover:bg-amber-500 transition"
          >
            🏆 Get Expert Certificate
          </button>
        )}
      </div>
    </div>
  );
}

function AnswerReview({ answeredQuestions }) {
  const [expanded, setExpanded] = useState(false);
  const hasReviewData = answeredQuestions.some((a) => a.text != null);
  if (!hasReviewData || answeredQuestions.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-8">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full text-left text-lg font-semibold text-slate-100 hover:text-emerald-400 transition"
      >
        <span>{expanded ? '▼' : '▶'}</span>
        <span>Review your answers ({answeredQuestions.length} questions)</span>
      </button>
      {expanded && (
        <div className="mt-4 space-y-4">
          {answeredQuestions.map((a, idx) => (
            <div
              key={a.questionId ?? idx}
              className={`rounded-lg border p-4 ${a.correct ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'}`}
            >
              <p className="font-medium text-slate-200 mb-2">Q{idx + 1}: {a.text}</p>
              <p className="text-slate-400 text-sm">
                {a.timedOut ? (
                  <span className="text-rose-400">Timed out (no answer submitted)</span>
                ) : (
                  <>Your answer: <span className={a.correct ? 'text-emerald-400' : 'text-rose-400'}>
                    {a.options?.[a.selectedIndex] ?? '—'}
                  </span></>
                )}
              </p>
              {!a.correct && (
                <p className="text-slate-400 text-sm mt-1">
                  Correct answer: <span className="text-emerald-400">{a.options?.[a.correctIndex] ?? '—'}</span>
                </p>
              )}
              {a.explanation && (
                <p className="text-slate-300 text-sm mt-2 italic">{a.explanation}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
