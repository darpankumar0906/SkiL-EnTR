import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import { Radar, Bar } from 'react-chartjs-2';
import { ROLES } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import { BENCHMARKS, CATEGORY_LABELS } from '../data/benchmarks';
import { useQuizStore } from '../store/useQuizStore';
import { computeCategoryScores, computeGapAnalysis, computeOverallScore } from '../utils/adaptiveQuiz';
import { saveApplicantResult } from '../utils/applicantResults';
import InfoTooltip from './InfoTooltip';
import TermsGlossary from './TermsGlossary';
import { TERM_DEFINITIONS } from '../data/termDefinitions';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

export default function Results() {
  const { selectedRole, answeredQuestions, goToRoadmap, goHome, isProMode, goToVideos, goToCertificate } = useQuizStore();
  const customRole = useAppStore((s) => s.customRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const applicantAssessmentActive = useAppStore((s) => s.applicantAssessmentActive);
  const applicantSelfRatings = useAppStore((s) => s.applicantSelfRatings);
  const savedResultRef = useRef(false);
  const exitApplicantAssessment = useAppStore((s) => s.exitApplicantAssessment);
  const role = selectedRole === 'custom' ? customRole : ROLES.find((r) => r.id === selectedRole);
  const benchmarks = selectedRole === 'custom' ? {} : (BENCHMARKS[selectedRole] ?? {});

  const { scores, gaps, overallScore } = useMemo(() => {
    if (!role) return { scores: {}, gaps: [], overallScore: 0 };
    const s = computeCategoryScores(answeredQuestions, role.categories);
    const g = computeGapAnalysis(s, benchmarks);
    const overall = computeOverallScore(s);
    return { scores: s, gaps: g, overallScore: overall };
  }, [role, answeredQuestions, benchmarks]);

  // Persist applicant assessment results for holder to view
  useEffect(() => {
    if (!applicantAssessmentActive || !role || savedResultRef.current) return;
    savedResultRef.current = true;
    saveApplicantResult({
      applicantId: currentUser?.uid ?? '',
      applicantName: currentUser?.name || currentUser?.displayName || currentUser?.email || 'Applicant',
      applicantEmail: currentUser?.email ?? '',
      roleId: role.id ?? 'custom',
      roleName: role.name ?? 'Custom Role',
      scores,
      gaps,
      overallScore,
      answeredQuestions,
      selfRatings: applicantSelfRatings || {},
    }).catch(() => {});
  }, [applicantAssessmentActive, role, scores, gaps, overallScore, answeredQuestions, currentUser, applicantSelfRatings]);

  const proPassed = isProMode && overallScore >= 85;
  const proFailed = isProMode && overallScore < 85;
  const weakCategories = proFailed
    ? [...gaps].sort((a, b) => a.score - b.score).slice(0, 4).map((g) => g.category)
    : [];

  const radarData = useMemo(() => {
    const labels = Object.keys(scores).map((c) => CATEGORY_LABELS[c] || c);
    const data = Object.values(scores);
    const benchData = Object.keys(scores).map((c) => benchmarks[c] ?? 70);
    return {
      labels,
      datasets: [
        { label: 'Your Score', data, fill: true, backgroundColor: 'rgba(16, 185, 129, 0.2)', borderColor: 'rgb(16, 185, 129)' },
        { label: 'Benchmark', data: benchData, fill: true, backgroundColor: 'rgba(34, 211, 238, 0.1)', borderColor: 'rgb(34, 211, 238)' },
      ],
    };
  }, [scores, benchmarks]);

  const barData = useMemo(() => {
    const labels = Object.keys(scores).map((c) => CATEGORY_LABELS[c] || c);
    return {
      labels,
      datasets: [
        { label: 'Your Score', data: Object.values(scores), backgroundColor: 'rgba(16, 185, 129, 0.8)' },
        { label: 'Benchmark', data: Object.keys(scores).map((c) => benchmarks[c] ?? 70), backgroundColor: 'rgba(34, 211, 238, 0.6)' },
      ],
    };
  }, [scores, benchmarks]);

  if (!role) return null;

  const gapCount = gaps.filter((g) => !g.meetsBenchmark).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        {isProMode && (
          <div className={`rounded-xl border p-4 mb-6 ${proPassed ? 'border-amber-500/50 bg-amber-500/10' : proFailed ? 'border-rose-500/50 bg-rose-500/10' : 'border-slate-700 bg-slate-800/50'}`}>
            <h2 className="text-lg font-semibold text-slate-100 mb-1">Pro Assessment Result: {overallScore}%</h2>
            {proPassed && <p className="text-amber-400">Congratulations! You scored ≥85%. You qualify for the Expert Certificate.</p>}
            {proFailed && <p className="text-rose-400">Score below 85%. Watch the remedial videos for your weak areas, then take the re-assessment.</p>}
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Your Results</h1>
            <p className="text-slate-400">Target role: {role.name}</p>
            <div className="mt-2">
              <TermsGlossary />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                if (applicantAssessmentActive) exitApplicantAssessment();
                goHome();
              }}
              className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition"
            >
              {applicantAssessmentActive ? '← Back to Portal' : 'Start Over'}
            </button>
            {proPassed && (
              <button onClick={goToCertificate} className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-500 transition">
                🏆 Get Expert Certificate
              </button>
            )}
            {proFailed && (
              <button
                onClick={() => goToVideos(weakCategories)}
                className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-500 transition"
              >
                📺 Watch Remedial Videos
              </button>
            )}
            {!isProMode && (
              <button onClick={goToRoadmap} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-500 transition">
                View Learning Roadmap →
              </button>
            )}
            {isProMode && !proPassed && !proFailed && (
              <button onClick={goToRoadmap} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-500 transition">
                View Learning Roadmap →
              </button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <h2 className="text-lg font-semibold mb-4 text-slate-100">Skill Profile (Radar)</h2>
            <div className="h-64">
              <Radar
                data={radarData}
                options={{
                  scales: { r: { min: 0, max: 100 } },
                  plugins: { legend: { labels: { color: '#94a3b8' } } },
                }}
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <h2 className="text-lg font-semibold mb-4 text-slate-100">
              Score vs <InfoTooltip term="Benchmark" definition={TERM_DEFINITIONS.benchmark}>Benchmark</InfoTooltip>
            </h2>
            <div className="h-64">
              <Bar
                data={barData}
                options={{
                  scales: {
                    x: { ticks: { color: '#94a3b8', maxRotation: 45 } },
                    y: { min: 0, max: 100, ticks: { color: '#94a3b8' } },
                  },
                  plugins: { legend: { labels: { color: '#94a3b8' } } },
                }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
          <h2 className="text-lg font-semibold mb-4 text-slate-100">
            <InfoTooltip term="Gap" definition={TERM_DEFINITIONS.gap}>Gap</InfoTooltip> Analysis
            <span className="ml-2">
              <InfoTooltip term="Theta" definition={TERM_DEFINITIONS.theta}>
                <span className="text-xs text-slate-500 cursor-help border-b border-dashed border-slate-600">(Theta)</span>
              </InfoTooltip>
            </span>
          </h2>
          {gapCount > 0 ? (
            <p className="text-slate-400 mb-4">You have {gapCount} skill {gapCount === 1 ? 'gap' : 'gaps'} below the entry-level benchmark.</p>
          ) : (
            <p className="text-emerald-400 mb-4">All skills meet the benchmark. Great job!</p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-600">
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Your Score</th>
                  <th className="pb-3 pr-4">Benchmark</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {gaps.map((g) => (
                  <tr key={g.category} className={`border-b border-slate-700/50 ${!g.meetsBenchmark ? 'bg-rose-500/5' : ''}`}>
                    <td className="py-3 pr-4 font-medium">{CATEGORY_LABELS[g.category] || g.category}</td>
                    <td className="py-3 pr-4">{g.score}%</td>
                    <td className="py-3 pr-4">{g.benchmark}%</td>
                    <td className="py-3">
                      {g.meetsBenchmark ? (
                        <span className="text-emerald-400">✓ Meets benchmark</span>
                      ) : (
                        <span className="text-rose-400">Gap: {g.gap}%</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <AnswerReview answeredQuestions={answeredQuestions} />
      </div>
    </div>
  );
}

function AnswerReview({ answeredQuestions }) {
  const [expanded, setExpanded] = useState(false);
  const hasReviewData = answeredQuestions.some((a) => a.text != null);
  if (!hasReviewData || answeredQuestions.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mt-6">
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
              {a.codeBlock && (
                <pre className="mb-3 rounded bg-slate-900 border border-slate-600 p-3 text-sm text-emerald-200 font-mono overflow-x-auto">
                  <code>{a.codeBlock}</code>
                </pre>
              )}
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
