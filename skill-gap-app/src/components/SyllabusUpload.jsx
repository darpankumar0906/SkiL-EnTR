import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { parseSyllabus } from '../utils/syllabusParser';

export default function SyllabusUpload() {
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const setAppStep = useAppStore((s) => s.setAppStep);
  const setSyllabusData = useAppStore((s) => s.setSyllabusData);

  const handleBack = () => setAppStep(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result;
        if (typeof content === 'string') setText(content);
      };
      reader.readAsText(file);
    } else {
      setError('Please upload a .txt file. For PDF, copy the text and paste below.');
    }
    e.target.value = '';
  };

  const handleBuildRoadmap = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Paste your syllabus text or upload a .txt file first.');
      return;
    }

    const parsed = parseSyllabus(trimmed);
    if (parsed.semesters.length === 0) {
      parsed.semesters.push({ title: 'Semester 1', courses: trimmed.split(/\n/).filter((l) => l.trim().length > 5).slice(0, 12) });
    }

    setSyllabusData(parsed);
    setAppStep('syllabusRoadmap');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={handleBack}
          className="text-slate-500 hover:text-slate-300 text-sm mb-6 flex items-center gap-1"
        >
          ← Back to Home
        </button>

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-8">
          <h1 className="text-2xl font-bold text-slate-100 mb-2">Upload Your Syllabus</h1>
          <p className="text-slate-500 mb-6">
            Paste your syllabus text or upload a .txt file. We&apos;ll build a semester-by-semester roadmap with learning resources.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Upload .txt file</label>
              <input
                type="file"
                accept=".txt,text/plain"
                onChange={handleFileChange}
                className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Or paste syllabus text</label>
              <textarea
                value={text}
                onChange={(e) => { setText(e.target.value); setError(null); }}
                placeholder="Paste your syllabus here. Include semester headers (e.g. Semester 1, Year 1) and course names for best results."
                rows={12}
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 resize-y"
              />
            </div>

            {error && <p className="text-rose-400 text-sm">{error}</p>}

            <button
              onClick={handleBuildRoadmap}
              disabled={!text.trim()}
              className="w-full rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Build Roadmap from Syllabus →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
