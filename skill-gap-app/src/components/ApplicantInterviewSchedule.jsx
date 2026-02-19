import { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useQuizStore } from '../store/useQuizStore';
import { getInterviewSchedules, registerApplicantForSlot } from '../utils/interviewSchedules';
import { getHolderAssessmentConfig } from '../utils/holderAssessmentConfig';

export default function ApplicantInterviewSchedule({ onBack }) {
  const currentUser = useAppStore((s) => s.currentUser);
  const setAppStep = useAppStore((s) => s.setAppStep);
  const setCustomRole = useAppStore((s) => s.setCustomRole);
  const setApplicantAssessmentActive = useAppStore((s) => s.setApplicantAssessmentActive);
  const setHolderAssessmentForApplicant = useAppStore((s) => s.setHolderAssessmentForApplicant);
  const selectRole = useQuizStore((s) => s.selectRole);

  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState(null);
  const [loadingAssessmentId, setLoadingAssessmentId] = useState(null);

  const loadSchedules = () => {
    getInterviewSchedules().then((list) => {
      const now = new Date();
      const today = now.toISOString().slice(0, 10);
      const upcoming = list.filter(
        (s) =>
          s.date > today ||
          (s.date === today && (s.time || '00:00') >= now.toTimeString().slice(0, 5))
      );
      setSchedules(upcoming);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const handleRegister = async (s) => {
    if (!currentUser) {
      alert('Please sign in to register for an interview slot.');
      return;
    }
    setRegisteringId(s.id);
    try {
      await registerApplicantForSlot(s.id, {
        applicantId: currentUser.uid,
        applicantName: currentUser.name || currentUser.displayName || currentUser.email || 'Applicant',
        applicantEmail: currentUser.email || '',
      });
      await loadSchedules();
    } catch (err) {
      alert(err.message || 'Failed to register.');
    } finally {
      setRegisteringId(null);
    }
  };

  const formatDate = (d) => {
    if (!d) return '';
    try {
      return new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return d;
    }
  };

  const isAssignedToMe = (s) => {
    if (currentUser?.uid && s.applicantId) return s.applicantId === currentUser.uid;
    if (s.applicantEmail && currentUser?.email) return s.applicantEmail.toLowerCase() === currentUser.email.toLowerCase();
    return false;
  };

  const handleTakeAssessment = async (s) => {
    if (!currentUser) return;
    setLoadingAssessmentId(s.id);
    try {
      const config = await getHolderAssessmentConfig(s.holderId);
      if (!config || ((config.customQuestions?.length || 0) + (config.selectedQuestionIds?.length || 0)) < 5) {
        alert('This holder has not configured their assessment yet. Use Custom Role Builder instead.');
        return;
      }
      const categories = config.selectedCategories?.length
        ? config.selectedCategories
        : ['frontend', 'backend'];
      setHolderAssessmentForApplicant({
        holderId: s.holderId,
        holderName: s.holderName || 'Holder',
        config,
      });
      setCustomRole({ id: 'custom', name: s.title || 'Assessment', categories });
      setApplicantAssessmentActive(true);
      selectRole('custom', config.difficultyLevel ?? 2);
      setAppStep('applicantAssessment');
    } catch (err) {
      alert(err.message || 'Failed to load assessment.');
    } finally {
      setLoadingAssessmentId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-100">My Interview Schedule</h2>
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
        Interview slots scheduled by the holder. Join at the scheduled time to give your interview.
      </p>

      {loading ? (
        <p className="text-slate-500">Loading schedule...</p>
      ) : schedules.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-8 text-center">
          <p className="text-slate-400 mb-2">No upcoming interviews scheduled.</p>
          <p className="text-slate-500 text-sm">The holder will add interview slots. Check back later.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {schedules.map((s) => {
            const assigned = isAssignedToMe(s);
            return (
              <div
                key={s.id}
                className={`rounded-xl border p-4 ${
                  assigned
                    ? 'border-emerald-500/50 bg-emerald-500/10'
                    : 'border-slate-700 bg-slate-800/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-100">{s.title || 'Interview'}</h3>
                    <p className="text-slate-400 text-sm mt-1">
                      {formatDate(s.date)} at{' '}
                      <span className="text-emerald-400">{s.time || '—'}</span>
                      <span className="text-slate-500"> ({s.durationMin} min)</span>
                    </p>
                    <p className="text-slate-500 text-xs mt-1">
                      By {s.holderName || 'Holder'}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {assigned ? (
                      <>
                        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400">
                          You are registered
                        </span>
                        <button
                          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50 transition"
                          onClick={() => handleTakeAssessment(s)}
                          disabled={loadingAssessmentId === s.id}
                        >
                          {loadingAssessmentId === s.id ? 'Loading...' : 'Take assessment for this interview'}
                        </button>
                      </>
                    ) : (
                      currentUser && (
                        <button
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition"
                          onClick={() => handleRegister(s)}
                          disabled={registeringId === s.id}
                        >
                          {registeringId === s.id ? 'Registering...' : 'Register for this slot'}
                        </button>
                      )
                    )}
                    <button
                      className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 transition"
                      onClick={() => {
                        alert('Interview join link will be available at the scheduled time. For now, please ensure you are present at ' + s.time + ' on ' + formatDate(s.date) + '.');
                      }}
                    >
                      Join Interview
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
    </div>
  );
}
