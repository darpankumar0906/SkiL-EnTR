import { useAppStore } from '../store/useAppStore';

export default function CompanyPortal() {
  const setAppStep = useAppStore((s) => s.setAppStep);
  const setUserType = useAppStore((s) => s.setUserType);
  const setCompanyPortal = useAppStore((s) => s.setCompanyPortal);

  const handleBackToLanding = () => {
    setUserType(null);
    setAppStep(null);
    setCompanyPortal(null);
  };

  const handleOwner = () => {
    setCompanyPortal('owner');
  };

  const handleApplicant = () => {
    setCompanyPortal('applicant');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="absolute top-4 left-4">
        <button
          onClick={handleBackToLanding}
          className="text-slate-500 hover:text-slate-300 text-sm flex items-center gap-1"
        >
          ← Back to Portal
        </button>
      </div>

      <div className="max-w-2xl w-full text-center">
        <h1 className="text-2xl font-bold text-slate-100 mb-2">Company User</h1>
        <p className="text-slate-500 text-sm mb-10">
          Choose your portal — Sign In and Register are the same for both
        </p>

        <div className="grid sm:grid-cols-2 gap-6">
          <button
            onClick={handleOwner}
            className="group flex flex-col items-center gap-4 rounded-2xl border-2 border-slate-600 bg-slate-800/50 px-8 py-12 transition hover:border-emerald-500/50 hover:bg-emerald-500/5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <span className="text-5xl">👔</span>
            <div>
              <h2 className="text-xl font-semibold text-slate-100 mb-1">Holder</h2>
              <p className="text-sm text-slate-400">
                For company owners and hiring managers
              </p>
            </div>
            <span className="text-slate-400 text-sm font-medium group-hover:text-emerald-400">
              Enter Holder →
            </span>
          </button>

          <button
            onClick={handleApplicant}
            className="group flex flex-col items-center gap-4 rounded-2xl border-2 border-slate-600 bg-slate-800/50 px-8 py-12 transition hover:border-amber-500/50 hover:bg-amber-500/5 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <span className="text-5xl">📋</span>
            <div>
              <h2 className="text-xl font-semibold text-slate-100 mb-1">Applicant</h2>
              <p className="text-sm text-slate-400">
                For job seekers and candidates
              </p>
            </div>
            <span className="text-slate-400 text-sm font-medium group-hover:text-amber-400">
              Enter Applicant →
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
