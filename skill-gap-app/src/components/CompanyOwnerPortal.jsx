import { useAppStore } from '../store/useAppStore';
import { logout as firebaseLogout } from '../lib/useFirebaseAuth';

const HOLDER_CARDS = [
  {
    id: 'assessment',
    icon: '📝',
    title: 'Configure Assessment',
    desc: 'Add questions, set difficulty • Build your hiring assessment',
    action: 'holderAssessmentConfig',
    primary: true,
  },
  {
    id: 'schedule',
    icon: '📅',
    title: 'Schedule Interviews',
    desc: 'Create slots • Applicants register and join at their time',
    action: 'holderScheduleInterviews',
  },
  {
    id: 'dashboard',
    icon: '📊',
    title: 'Hiring Dashboard',
    desc: 'Metrics, Hold vs. Hire, time-to-hire • Diversity tracking',
    action: 'holderHiringDashboard',
  },
  {
    id: 'profiles',
    icon: '👤',
    title: 'Applicant Profiles',
    desc: 'View registered applicants • Assessment results & decisions',
    action: 'holderApplicantProfiles',
  },
];

export default function CompanyOwnerPortal() {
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
                  onClick={() => { setAuthContext('holder'); setAppStep('auth'); }}
                  className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-800 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setAuthContext('holder'); setAppStep('auth'); }}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 transition"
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
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-100">
            {currentUser ? `Hi, ${currentUser.name}` : 'DaShBoArD'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Configure assessments, schedule interviews, and manage applicants.
          </p>
        </div>

        <div className="space-y-4">
          {HOLDER_CARDS.map((card) => (
            <button
              key={card.id}
              onClick={() => setAppStep(card.action)}
              className={`w-full rounded-2xl border overflow-hidden transition text-left ${
                card.primary
                  ? 'border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 to-slate-800/80'
                  : 'border-slate-700 bg-slate-800/50 hover:bg-slate-700/50'
              }`}
            >
              <div className="px-5 py-4 flex items-center gap-4">
                <span className="text-3xl">{card.icon}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-100">{card.title}</h3>
                  <p className="text-slate-500 text-sm truncate">{card.desc}</p>
                </div>
                <span className="text-slate-400 text-sm shrink-0">→</span>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
