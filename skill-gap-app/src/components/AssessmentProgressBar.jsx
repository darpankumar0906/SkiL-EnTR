export default function AssessmentProgressBar({ current, total, label = 'Question' }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  const remaining = total - current;
  const almostDone = pct >= 70;
  const halfway = pct >= 40 && pct < 70;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center text-sm text-slate-400 mb-1">
        <span>{label} {current} of {total}</span>
        <span className="font-medium tabular-nums">{pct}%</span>
      </div>
      <div className="h-3 rounded-full bg-slate-700 overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      {almostDone && remaining > 0 && (
        <p className="text-xs text-emerald-400 mt-2">Almost there! {remaining} {remaining === 1 ? 'question' : 'questions'} left.</p>
      )}
      {halfway && (
        <p className="text-xs text-slate-500 mt-2">You&apos;re halfway through — keep going!</p>
      )}
    </div>
  );
}
