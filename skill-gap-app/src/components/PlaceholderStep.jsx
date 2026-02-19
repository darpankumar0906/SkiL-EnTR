export default function PlaceholderStep({ title, onBack }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-200 mb-2">{title}</h1>
        <p className="text-slate-500 text-sm mb-6">This feature is coming soon.</p>
        <button
          onClick={onBack}
          className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition"
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}
