import { useState } from 'react';
import { ROLES } from '../data/questions';
import { useQuizStore } from '../store/useQuizStore';
import { useAppStore } from '../store/useAppStore';
import { logout as firebaseLogout } from '../lib/useFirebaseAuth';
import TermsGlossary from './TermsGlossary';

export default function Home() {
  const selectRole = useQuizStore((s) => s.selectRole);
  const setUserName = useQuizStore((s) => s.setUserName);
  const isProMode = useQuizStore((s) => s.isProMode);
  const setProMode = useQuizStore((s) => s.setProMode);
  const setAppStep = useAppStore((s) => s.setAppStep);
  const setAuthContext = useAppStore((s) => s.setAuthContext);
  const setUserType = useAppStore((s) => s.setUserType);
  const currentUser = useAppStore((s) => s.currentUser);

  const [name, setName] = useState('');
  const [showRolePicker, setShowRolePicker] = useState(false);

  const handleSelectRole = (roleId) => {
    setUserName(name.trim() || 'Learner');
    selectRole(roleId);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* App header */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/95 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <button
            onClick={() => { setUserType(null); setAppStep(null); }}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-sm transition"
          >
            <span>←</span>
            <span>Portal</span>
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
                  onClick={() => { setAuthContext('college'); setAppStep('auth'); }}
                  className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-800 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setAuthContext('college'); setAppStep('auth'); }}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 transition"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main content - app-style */}
      <main className="flex-1 p-4 sm:p-6 max-w-2xl mx-auto w-full">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-100">
            {currentUser ? `Hi, ${currentUser.name}` : 'College Student'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Take adaptive assessments, discover gaps, and get a personalized roadmap.
          </p>
          <div className="mt-2">
            <TermsGlossary />
          </div>
        </div>

        {/* Feature cards */}
        <div className="space-y-4 mb-8">
          <button
            onClick={() => setAppStep('syllabusUpload')}
            className="w-full rounded-2xl border border-slate-700 bg-slate-800/50 overflow-hidden transition text-left hover:bg-slate-700/30"
          >
            <div className="px-5 py-4 flex items-center gap-4">
              <span className="text-3xl">📄</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-100">Upload syllabus & build roadmap</h3>
                <p className="text-slate-500 text-sm truncate">
                  Semester-by-semester guidance • Recommended resources
                </p>
              </div>
              <span className="text-slate-400 text-sm shrink-0">→</span>
            </div>
          </button>

          <button
            onClick={() => setAppStep('studentInput')}
            className="w-full rounded-2xl border border-slate-700 bg-slate-800/50 overflow-hidden transition text-left hover:bg-slate-700/30"
          >
            <div className="px-5 py-4 flex items-center gap-4">
              <span className="text-3xl">🎓</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-100">What should I learn in first year?</h3>
                <p className="text-slate-500 text-sm truncate">
                  Degree + Year + Interests → 5 skills & practical roadmap
                </p>
              </div>
              <span className="text-slate-400 text-sm shrink-0">→</span>
            </div>
          </button>

          {currentUser ? (
            <div className="rounded-2xl border overflow-hidden transition border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-slate-800/80">
              <div className="px-5 py-4 flex items-center gap-4">
                <span className="text-3xl">📝</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-100">Daily Challenge</h3>
                  <p className="text-slate-500 text-sm truncate">
                    15 questions • Compete on the leaderboard
                  </p>
                </div>
              </div>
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
            </div>
          ) : (
            <button
              onClick={() => setAppStep('dailyRankings')}
              className="w-full rounded-2xl border border-slate-700 bg-slate-800/50 overflow-hidden transition text-left hover:bg-slate-700/30"
            >
              <div className="px-5 py-4 flex items-center gap-4">
                <span className="text-3xl">🏆</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-100">View daily rankings</h3>
                  <p className="text-slate-500 text-sm truncate">
                    Sign in to take assessments and compete
                  </p>
                </div>
                <span className="text-slate-400 text-sm shrink-0">→</span>
              </div>
            </button>
          )}

          {/* Skill gap assessment - role selection */}
          <div className="rounded-2xl border border-slate-700 bg-slate-800/50 overflow-hidden">
            <button
              onClick={() => setShowRolePicker(!showRolePicker)}
              className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-slate-700/30 transition"
            >
              <span className="text-3xl">🎯</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-100">Skill gap assessment</h3>
                <p className="text-slate-500 text-sm truncate">
                  Adaptive quiz • Gap analysis • Learning roadmap
                </p>
              </div>
              <span className="text-slate-400 text-sm shrink-0">{showRolePicker ? '▼' : '▶'}</span>
            </button>
            {showRolePicker && (
              <div className="border-t border-slate-700/50 p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Your name (for certificate)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setProMode(false)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                      !isProMode ? 'bg-emerald-600 text-white' : 'border border-slate-600 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    Regular
                  </button>
                  <button
                    onClick={() => setProMode(true)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition flex items-center gap-1.5 ${
                      isProMode ? 'bg-amber-600 text-white' : 'border border-slate-600 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    <span>⭐</span> Pro
                  </button>
                </div>
                {isProMode && (
                  <p className="text-amber-400/90 text-xs">
                    Score ≥85% for Expert Certificate. Below: remedial videos & re-assessment.
                  </p>
                )}
                <div>
                  <p className="text-sm font-medium text-slate-400 mb-2">Select your target role</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ROLES.map((role) => (
                      <button
                        key={role.id}
                        onClick={() => handleSelectRole(role.id)}
                        className="rounded-xl border border-slate-600 bg-slate-900/50 px-4 py-3 text-sm font-medium text-slate-100 transition hover:border-emerald-500/50 hover:bg-slate-800"
                      >
                        {role.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
