import { useAppStore } from '../store/useAppStore';
import { logout as firebaseLogout } from '../lib/useFirebaseAuth';
import CustomRoleBuilder from './CustomRoleBuilder';

const APP_CARDS = [
  {
    id: 'daily',
    icon: '📝',
    title: 'Daily Challenge',
    desc: '15-question assessment • Compete on the leaderboard',
    cta: 'Take Assessment',
    ctaAlt: 'View Leaderboard',
    action: 'dailyAssessment',
    actionAlt: 'dailyRankings',
    primary: true,
    requiresAuth: true,
  },
  {
    id: 'schedule',
    icon: '📅',
    title: 'Interview Schedule',
    desc: 'View slots set by the holder • Join at your time',
    cta: 'My Schedule',
    action: 'applicantInterviewSchedule',
  },
  {
    id: 'custom',
    icon: '🎯',
    title: 'Custom Role',
    desc: 'Upload job description • Get tailored assessment',
    cta: 'Build Role',
    action: 'customRoleBuilder',
    expand: true,
  },
];

export default function CompanyApplicantPortal() {
  const setAppStep = useAppStore((s) => s.setAppStep);
  const setAuthContext = useAppStore((s) => s.setAuthContext);
  const setCompanyPortal = useAppStore((s) => s.setCompanyPortal);
  const currentUser = useAppStore((s) => s.currentUser);

  const handleBack = () => setCompanyPortal(null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* App header */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/95 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-sm transition"
          >
            <span>←</span>
            <span>Company</span>
          </button>
          <h1 className="text-lg font-semibold text-slate-100">DaShBoArD</h1>
          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                <span className="text-slate-500 text-sm max-w-[100px] truncate hidden sm:inline">
                  {currentUser.name}
                </span>
                <button
                  onClick={firebaseLogout}
                  className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => { setAuthContext('applicant'); setAppStep('auth'); }}
                  className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-800 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setAuthContext('applicant'); setAppStep('auth'); }}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-500 transition"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main content - app-style grid */}
      <main className="flex-1 p-4 sm:p-6 max-w-2xl mx-auto w-full">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-100">
            {currentUser ? `Hi, ${currentUser.name}` : 'DaShBoArD'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Take assessments, schedule interviews, and build your profile.
          </p>
        </div>

        {/* Feature cards */}
        <div className="space-y-4">
          {APP_CARDS.filter((c) => c.id !== 'custom').map((card) => (
              <div
                key={card.id}
                className={`rounded-2xl border overflow-hidden transition ${
                  card.primary
                    ? 'border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-slate-800/80'
                    : 'border-slate-700 bg-slate-800/50'
                }`}
              >
                <button
                  onClick={() => {
                    if (card.id === 'daily') {
                      if (currentUser) setAppStep(card.action);
                      else setAppStep(card.actionAlt);
                    } else {
                      setAppStep(card.action);
                    }
                  }}
                  className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-slate-700/30 transition"
                >
                  <span className="text-3xl">{card.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-100">{card.title}</h3>
                    <p className="text-slate-500 text-sm truncate">{card.desc}</p>
                  </div>
                  <span className="text-slate-400 text-sm shrink-0">→</span>
                </button>
                {card.id === 'daily' && currentUser && (
                  <div className="flex border-t border-slate-700/50">
                    <button
                      onClick={() => setAppStep('dailyAssessment')}
                      className="flex-1 py-3 text-sm font-medium text-amber-400 hover:bg-amber-500/10 transition"
                    >
                      Take Assessment
                    </button>
                    <button
                      onClick={() => setAppStep('dailyRankings')}
                      className="flex-1 py-3 text-sm font-medium text-slate-400 hover:bg-slate-700/50 border-l border-slate-700/50 transition"
                    >
                      Leaderboard
                    </button>
                  </div>
                )}
              </div>
            ))}

          {/* Custom Role Builder - expandable section */}
          <div className="rounded-2xl border border-slate-700 bg-slate-800/50 overflow-hidden">
            <div className="px-5 py-4 flex items-center gap-4">
              <span className="text-3xl">🎯</span>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-100">Custom Role Builder</h3>
                <p className="text-slate-500 text-sm">Upload resume or LinkedIn • Pre-fill skills • Job description • Tailored assessment</p>
              </div>
            </div>
            <div className="border-t border-slate-700/50 p-5">
              <CustomRoleBuilder onStartAssessment={() => setAppStep('applicantAssessment')} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
