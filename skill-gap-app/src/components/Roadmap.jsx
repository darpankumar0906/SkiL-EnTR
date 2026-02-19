import { useMemo } from 'react';
import { ROLES } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import { BENCHMARKS, CATEGORY_LABELS } from '../data/benchmarks';
import { RESOURCES } from '../data/resources';
import { useQuizStore } from '../store/useQuizStore';
import { computeCategoryScores, computeGapAnalysis, sortGapsByPriority } from '../utils/adaptiveQuiz';
import InfoTooltip from './InfoTooltip';
import TermsGlossary from './TermsGlossary';
import { TERM_DEFINITIONS } from '../data/termDefinitions';

export default function Roadmap() {
  const { selectedRole, answeredQuestions, goHome } = useQuizStore();
  const customRole = useAppStore((s) => s.customRole);
  const applicantAssessmentActive = useAppStore((s) => s.applicantAssessmentActive);
  const exitApplicantAssessment = useAppStore((s) => s.exitApplicantAssessment);
  const role = selectedRole === 'custom' ? customRole : ROLES.find((r) => r.id === selectedRole);
  const benchmarks = selectedRole === 'custom' ? {} : (BENCHMARKS[selectedRole] ?? {});

  const prioritizedGaps = useMemo(() => {
    if (!role) return [];
    const scores = computeCategoryScores(answeredQuestions, role.categories);
    const gaps = computeGapAnalysis(scores, benchmarks);
    const withGaps = gaps.filter((g) => !g.meetsBenchmark);
    return sortGapsByPriority(withGaps);
  }, [role, answeredQuestions, benchmarks]);

  if (!role) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Your Learning Roadmap</h1>
            <p className="text-slate-400">
              Prioritized by <InfoTooltip term="Gap" definition={TERM_DEFINITIONS.gap}>skill gap</InfoTooltip> size for {role.name}
            </p>
            <div className="mt-2">
              <TermsGlossary />
            </div>
          </div>
          <button
            onClick={() => {
              if (applicantAssessmentActive) exitApplicantAssessment();
              goHome();
            }}
            className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition"
          >
            {applicantAssessmentActive ? '← Back to Portal' : 'Start Over'}
          </button>
        </div>

        {prioritizedGaps.length === 0 ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
            <p className="text-emerald-400 font-medium">All skills meet the benchmark!</p>
            <p className="text-slate-400 mt-2">Keep learning and consider leveling up to more advanced topics.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {prioritizedGaps.map((gap, idx) => {
              const resources = RESOURCES[gap.category] ?? [];
              return (
                <div
                  key={gap.category}
                  className="rounded-xl border border-slate-700 bg-slate-800/50 overflow-hidden"
                >
                  <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-rose-500/5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/20 text-rose-400 font-bold">
                        {idx + 1}
                      </span>
                      <div>
                        <h2 className="font-semibold text-slate-100">{CATEGORY_LABELS[gap.category] || gap.category}</h2>
                        <p className="text-sm text-slate-400">
                          Your score: {gap.score}% • Benchmark: {gap.benchmark}% • Gap: {gap.gap}%
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-rose-500/20 px-3 py-1 text-sm text-rose-400">
                      Priority {idx + 1}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-slate-300 mb-3">Recommended resources</h3>
                    <ul className="space-y-2">
                      {resources.slice(0, 4).map((r, i) => (
                        <li key={i} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 hover:underline"
                          >
                            {r.name}
                          </a>
                          <span className="text-slate-500">
                            {r.type} • ~{r.estWeeks} weeks @ {r.hrsPerWeek} hrs/week
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-slate-500">
                      Est. time to close gap: ~{resources[0]?.estWeeks ?? '2-4'} weeks at {resources[0]?.hrsPerWeek ?? 5} hrs/week
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-sm text-slate-500 text-center">
          Focus on the top gaps first. All resources are free or have free tiers.
        </p>
      </div>
    </div>
  );
}
