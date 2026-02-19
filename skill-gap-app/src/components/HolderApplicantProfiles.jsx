import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getInterviewSchedules } from '../utils/interviewSchedules';
import { getApplicantResultsByApplicantIds, getApplicantResultsByEmail } from '../utils/applicantResults';
import { saveHireDecision, getHireDecisions } from '../utils/holderHiringMetrics';
import { predictRetention } from '../utils/retentionModel';
import { CATEGORY_LABELS } from '../data/benchmarks';

export default function HolderApplicantProfiles({ onBack }) {
  const currentUser = useAppStore((s) => s.currentUser);
  const [schedules, setSchedules] = useState([]);
  const [resultsMap, setResultsMap] = useState({});
  const [decisionsMap, setDecisionsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [diversityFilter, setDiversityFilter] = useState('all');

  const holderId = currentUser?.uid || 'anon';

  const loadDecisions = useCallback(async () => {
    const d = await getHireDecisions(holderId);
    setDecisionsMap(d);
  }, [holderId]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const list = await getInterviewSchedules(holderId);
        if (cancelled) return;
        setSchedules(list);

        const applicantIds = [...new Set(list.filter((s) => s.applicantId).map((s) => s.applicantId))];
        const applicantEmails = [...new Set(list.filter((s) => s.applicantEmail && !s.applicantId).map((s) => s.applicantEmail.toLowerCase().trim()))];
        const map = {};
        if (applicantIds.length > 0) {
          const results = await getApplicantResultsByApplicantIds(applicantIds);
          if (cancelled) return;
          results.forEach(({ applicantId, results: res }) => {
            map[applicantId] = res;
          });
        }
        for (const email of applicantEmails) {
          if (map[email]) continue;
          const res = await getApplicantResultsByEmail(email);
          if (cancelled) return;
          if (res.length > 0) map[email] = res;
        }
        if (!cancelled) setResultsMap(map);
        const d = await getHireDecisions(holderId);
        if (!cancelled) setDecisionsMap(d);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [holderId]);

  const applicants = [...new Map(
    schedules
      .filter((s) => s.applicantId || s.applicantEmail)
      .map((s) => [
        s.applicantId || s.applicantEmail,
        {
          applicantId: s.applicantId,
          applicantName: s.applicantName || s.applicantEmail || 'Unknown',
          applicantEmail: s.applicantEmail || '',
        },
      ])
  ).values()];

  const selectedData = selectedApplicant
    ? {
        ...applicants.find((a) => (a.applicantId || a.applicantEmail) === selectedApplicant),
        results: resultsMap[selectedApplicant] || [],
      }
    : null;

  if (selectedData) {
    const applicantKey = selectedData.applicantId || selectedData.applicantEmail;
    const latest = selectedData.results[0];
    const decision = decisionsMap[selectedData.applicantId] || decisionsMap[applicantKey] || decisionsMap[selectedData.applicantEmail?.toLowerCase()];
    const retention = latest ? predictRetention(latest) : null;

    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelectedApplicant(null)}
            className="text-slate-500 hover:text-slate-300 text-sm mb-6"
          >
            ← Back to applicants
          </button>
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
            <h2 className="text-xl font-semibold text-slate-100 mb-2">
              {selectedData.applicantName}
            </h2>
            {selectedData.applicantEmail && (
              <p className="text-slate-400 text-sm mb-4">{selectedData.applicantEmail}</p>
            )}
            {latest ? (
              <ApplicantResultView
                result={latest}
                retention={retention}
                applicantKey={applicantKey}
                holderId={holderId}
                decision={decision}
                onDecisionChange={loadDecisions}
              />
            ) : (
              <p className="text-slate-500">No assessment results yet. Applicant may complete a custom role assessment from the Applicant Portal.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-100">Applicant Profiles</h2>
          {onBack && (
            <button
              onClick={onBack}
              className="text-slate-500 hover:text-slate-300 text-sm"
            >
              ← Back
            </button>
          )}
        </div>
        <p className="text-slate-400 text-sm mb-6">
          Applicants who have registered for your interview slots. View their profiles and assessment results.
        </p>
        {loading ? (
          <p className="text-slate-500">Loading...</p>
        ) : applicants.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-8 text-center">
            <p className="text-slate-400 mb-2">No applicants have registered yet.</p>
            <p className="text-slate-500 text-sm">
              Applicants sign in and register for your interview slots from the Applicant Portal. Create slots first from Schedule Interviews.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-sm">Diversity filter:</span>
              <button
                onClick={() => setDiversityFilter('all')}
                className={`rounded-lg px-3 py-1 text-sm ${diversityFilter === 'all' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                All
              </button>
              <button
                onClick={() => setDiversityFilter('diverse')}
                className={`rounded-lg px-3 py-1 text-sm ${diversityFilter === 'diverse' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                D&I tracked
              </button>
            </div>
            <div className="space-y-3">
            {applicants
              .filter((a) => {
                if (diversityFilter !== 'diverse') return true;
                const id = a.applicantId || a.applicantEmail;
                const d = decisionsMap[a.applicantId] || decisionsMap[id];
                return d?.diversityTag;
              })
              .map((a) => {
              const id = a.applicantId || a.applicantEmail;
              const results = resultsMap[id] || [];
              const latest = results[0];
              const retention = latest ? predictRetention(latest) : null;
              const dec = decisionsMap[a.applicantId] || decisionsMap[id];
              return (
                <div
                  key={id}
                  className="rounded-xl border border-slate-700 bg-slate-800/50 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-medium text-slate-100">{a.applicantName}</h3>
                    {a.applicantEmail && (
                      <p className="text-slate-500 text-sm">{a.applicantEmail}</p>
                    )}
                    {latest && (
                      <p className="text-emerald-400 text-sm mt-1">
                        Latest: {latest.roleName} — {latest.overallScore}%
                        {retention && (
                          <span className={`ml-2 text-xs ${
                            retention.recommendation === 'hire' ? 'text-emerald-400' :
                            retention.recommendation === 'hold' ? 'text-amber-400' : 'text-slate-400'
                          }`}>
                            ({retention.label})
                          </span>
                        )}
                      </p>
                    )}
                    {dec?.diversityTag && (
                      <span className="inline-block mt-1 rounded-full bg-pink-500/20 px-2 py-0.5 text-xs text-pink-400">
                        D&I
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedApplicant(id)}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 transition shrink-0"
                  >
                    View Profile
                  </button>
                </div>
              );
            })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ApplicantResultView({ result, retention, applicantKey, holderId, decision, onDecisionChange }) {
  const { roleName, overallScore, scores, gaps, answeredQuestions, selfRatings } = result;
  const gapList = Array.isArray(gaps) ? gaps : [];
  const scoreEntries = scores && typeof scores === 'object' ? Object.entries(scores) : [];
  const [saving, setSaving] = useState(false);
  const [diversityTag, setDiversityTag] = useState(decision?.diversityTag || '');
  useEffect(() => {
    setDiversityTag(decision?.diversityTag || '');
  }, [decision?.diversityTag]);

  const handleDecision = async (hireStatus) => {
    setSaving(true);
    try {
      await saveHireDecision(holderId, applicantKey, { hireStatus, diversityTag: diversityTag || undefined });
      onDecisionChange?.();
    } finally {
      setSaving(false);
    }
  };

  const handleDiversityTag = async () => {
    setSaving(true);
    try {
      await saveHireDecision(holderId, applicantKey, {
        hireStatus: decision?.hireStatus || 'hold',
        diversityTag: diversityTag.trim() || '',
      });
      onDecisionChange?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-600 bg-slate-900/50 p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-medium text-slate-200 mb-2">Assessment: {roleName}</h3>
            <p className="text-3xl font-bold text-emerald-400">{overallScore}%</p>
          </div>
          {retention && (
            <div className="rounded-lg bg-slate-800 px-4 py-2 border border-slate-600">
              <p className="text-slate-400 text-xs">Hold vs. Hire</p>
              <p className={`font-semibold ${
                retention.recommendation === 'hire' ? 'text-emerald-400' :
                retention.recommendation === 'hold' ? 'text-amber-400' : 'text-slate-400'
              }`}>
                {retention.label} ({retention.score}%)
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-600 bg-slate-800/50 p-4">
        <h3 className="text-sm font-medium text-slate-300 mb-3">Hire decision & D&I tracking</h3>
        <div className="flex flex-wrap gap-2 items-center">
          {['hire', 'hold', 'pass'].map((status) => (
            <button
              key={status}
              onClick={() => handleDecision(status)}
              disabled={saving}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition disabled:opacity-50 ${
                decision?.hireStatus === status
                  ? status === 'hire' ? 'bg-emerald-600 text-white'
                    : status === 'hold' ? 'bg-amber-600 text-white'
                    : 'bg-slate-600 text-white'
                  : 'border border-slate-600 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {status}
            </button>
          ))}
          <div className="flex gap-2 items-center ml-4">
            <input
              type="text"
              value={diversityTag}
              onChange={(e) => setDiversityTag(e.target.value)}
              onBlur={handleDiversityTag}
              placeholder="D&I tag (e.g. underrepresented)"
              className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 w-48"
            />
            <span className="text-slate-500 text-xs">Track for diversity metrics</span>
          </div>
        </div>
      </div>

      {selfRatings && typeof selfRatings === 'object' && Object.keys(selfRatings).length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-2">Self-rated vs Assessed</h3>
          <p className="text-slate-500 text-xs mb-2">Applicant pre-filled skills from resume/LinkedIn (1–5) vs assessment score</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-600">
                  <th className="pb-2 pr-4">Category</th>
                  <th className="pb-2 pr-4">Self (1–5)</th>
                  <th className="pb-2">Assessed</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(selfRatings).map(([cat, self]) => (
                  <tr key={cat} className="border-b border-slate-700/50">
                    <td className="py-2 pr-4 text-slate-300">{CATEGORY_LABELS[cat] || cat}</td>
                    <td className="py-2 pr-4 text-slate-400">{self}/5</td>
                    <td className="py-2 text-slate-100">{scores?.[cat] != null ? `${scores[cat]}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {scoreEntries.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-2">Category Scores</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-600">
                  <th className="pb-2 pr-4">Category</th>
                  <th className="pb-2">Score</th>
                </tr>
              </thead>
              <tbody>
                {scoreEntries.map(([cat, score]) => (
                  <tr key={cat} className="border-b border-slate-700/50">
                    <td className="py-2 pr-4 text-slate-300">{CATEGORY_LABELS[cat] || cat}</td>
                    <td className="py-2 text-slate-100">{score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {gapList.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-2">Gap Analysis</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-600">
                  <th className="pb-2 pr-4">Category</th>
                  <th className="pb-2 pr-4">Score</th>
                  <th className="pb-2 pr-4">Benchmark</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {gapList.map((g) => (
                  <tr key={g.category} className={`border-b border-slate-700/50 ${!g.meetsBenchmark ? 'bg-rose-500/5' : ''}`}>
                    <td className="py-2 pr-4 text-slate-300">{CATEGORY_LABELS[g.category] || g.category}</td>
                    <td className="py-2 pr-4 text-slate-100">{g.score}%</td>
                    <td className="py-2 pr-4 text-slate-400">{g.benchmark ?? 70}%</td>
                    <td className="py-2">
                      {g.meetsBenchmark ? (
                        <span className="text-emerald-400">✓ Meets benchmark</span>
                      ) : (
                        <span className="text-rose-400">Gap: {g.gap ?? 0}%</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {Array.isArray(answeredQuestions) && answeredQuestions.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-2">Answer Review ({answeredQuestions.length} questions)</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {answeredQuestions.slice(0, 10).map((a, idx) => (
              <div
                key={a.questionId ?? idx}
                className={`rounded-lg border p-3 text-sm ${a.correct ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'}`}
              >
                <p className="text-slate-200 line-clamp-2">{a.text}</p>
                <p className="text-slate-500 mt-1">
                  {a.correct ? '✓ Correct' : '✗ Incorrect'}
                  {a.options?.[a.selectedIndex] != null && ` — ${a.options[a.selectedIndex]}`}
                </p>
              </div>
            ))}
            {answeredQuestions.length > 10 && (
              <p className="text-slate-500 text-sm">... and {answeredQuestions.length - 10} more</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
