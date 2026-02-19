import { useAppStore } from '../store/useAppStore';

export default function LandingPage() {
  const setUserType = useAppStore((s) => s.setUserType);
  const setAppStep = useAppStore((s) => s.setAppStep);

  const handleCollegeStudent = () => {
    setUserType('student');
    setAppStep(null);
  };

  const handleCompanyUser = () => {
    setUserType('business');
    setAppStep('companyChoice');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          AI Skill Gap Identifier
        </h1>
        <p className="text-slate-500 text-sm mb-12">
          Choose your portal to get started
        </p>

        <div className="grid sm:grid-cols-2 gap-6">
          <button
            onClick={handleCollegeStudent}
            className="group flex flex-col items-center gap-4 rounded-2xl border-2 border-emerald-500/50 bg-emerald-500/5 px-8 py-12 text-left transition hover:border-emerald-400 hover:bg-emerald-500/10 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <span className="text-5xl">🎓</span>
            <div>
              <h2 className="text-xl font-semibold text-slate-100 mb-1">College Student</h2>
              <p className="text-sm text-slate-400">
                Take assessments, discover skill gaps, and get a personalized learning roadmap
              </p>
            </div>
            <span className="text-emerald-400 text-sm font-medium group-hover:underline">
              Enter as Student →
            </span>
          </button>

          <button
            onClick={handleCompanyUser}
            className="group flex flex-col items-center gap-4 rounded-2xl border-2 border-amber-500/50 bg-amber-500/5 px-8 py-12 text-left transition hover:border-amber-400 hover:bg-amber-500/10 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <span className="text-5xl">🏢</span>
            <div>
              <h2 className="text-xl font-semibold text-slate-100 mb-1">Company User</h2>
              <p className="text-sm text-slate-400">
                Access as Holder or Applicant — same sign in & register
              </p>
            </div>
            <span className="text-amber-400 text-sm font-medium group-hover:underline">
              Enter as Company User →
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
