import { useState, useCallback } from 'react';
import { parseJobDescription } from '../utils/jobDescriptionParser';
import { parseResumeForSelfRatings } from '../utils/resumeParser';
import { CATEGORY_LABELS } from '../data/benchmarks';
import { useAppStore } from '../store/useAppStore';
import { useQuizStore } from '../store/useQuizStore';

export default function CustomRoleBuilder({ onStartAssessment }) {
  const [inputMode, setInputMode] = useState('paste');
  const [pastetedText, setPastetedText] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [parsed, setParsed] = useState(null);
  const [editedName, setEditedName] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(new Set());

  // Resume / LinkedIn
  const [resumeMode, setResumeMode] = useState('paste');
  const [resumeText, setResumeText] = useState('');
  const [resumeError, setResumeError] = useState('');
  const [selfRatings, setSelfRatings] = useState({});
  const [showResumeSection, setShowResumeSection] = useState(false);

  const setCustomRole = useAppStore((s) => s.setCustomRole);
  const setApplicantSelfRatings = useAppStore((s) => s.setApplicantSelfRatings);
  const setApplicantAssessmentActive = useAppStore((s) => s.setApplicantAssessmentActive);

  const handleParse = useCallback(() => {
    const text = pastetedText.trim();
    if (!text) return;
    const result = parseJobDescription(text);
    setParsed(result);
    setEditedName(result.roleName);
    setSelectedCategories(new Set(result.categories));
    setUploadError('');
  }, [pastetedText]);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    if (file.size > 500_000) {
      setUploadError('File too large (max 500KB). Try pasting the text instead.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result ?? '';
      if (typeof text !== 'string') {
        setUploadError('Could not read file. Please use a .txt file or paste the text.');
        return;
      }
      setPastetedText(text);
      const result = parseJobDescription(text);
      setParsed(result);
      setEditedName(result.roleName);
      setSelectedCategories(new Set(result.categories));
    };
    reader.onerror = () => setUploadError('Failed to read file.');
    reader.readAsText(file, 'utf-8');
  }, []);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleParseResume = useCallback(() => {
    const text = resumeText.trim();
    if (!text) {
      setResumeError('Enter or paste your resume / LinkedIn text.');
      return;
    }
    setResumeError('');
    const ratings = parseResumeForSelfRatings(text);
    setSelfRatings((prev) => ({ ...prev, ...ratings }));
    setApplicantSelfRatings(ratings);
  }, [resumeText, setApplicantSelfRatings]);

  const handleResumeFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeError('');
    if (file.size > 500_000) {
      setResumeError('File too large (max 500KB). Paste the text instead.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result ?? '';
      if (typeof text !== 'string') {
        setResumeError('Could not read file. Use .txt or paste text.');
        return;
      }
      setResumeText(text);
      const ratings = parseResumeForSelfRatings(text);
      setSelfRatings((prev) => ({ ...prev, ...ratings }));
      setApplicantSelfRatings(ratings);
    };
    reader.onerror = () => setResumeError('Failed to read file.');
    reader.readAsText(file, 'utf-8');
  }, [setApplicantSelfRatings]);

  const setRating = (cat, value) => {
    const v = Number(value);
    if (v >= 1 && v <= 5) {
      const next = { ...selfRatings, [cat]: v };
      setSelfRatings(next);
      setApplicantSelfRatings(next);
    }
  };

  const handleStartAssessment = () => {
    const name = editedName.trim() || 'Custom Role';
    const cats = [...selectedCategories];
    if (cats.length === 0) return;
    setCustomRole({ id: 'custom', name, categories: cats });
    if (Object.keys(selfRatings).length > 0) setApplicantSelfRatings(selfRatings);
    setApplicantAssessmentActive(true);
    useQuizStore.getState().selectRole('custom');
    onStartAssessment?.();
  };

  const allCategories = Object.keys(CATEGORY_LABELS);

  return (
    <div className="space-y-6">
      {/* Optional: Resume / LinkedIn for pre-filling skill ratings */}
      <div className="rounded-xl border border-slate-700 bg-slate-800/30 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowResumeSection(!showResumeSection)}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-700/20 transition"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">📄</span>
            <span className="font-medium text-slate-200">Add resume or LinkedIn to pre-fill skills</span>
          </div>
          <span className="text-slate-500 text-sm">{showResumeSection ? '▼' : '▶'}</span>
        </button>
        {showResumeSection && (
          <div className="border-t border-slate-700/50 p-4 space-y-4">
            <p className="text-slate-500 text-sm">
              Paste your resume text or LinkedIn profile (About, Experience, Skills). We&apos;ll extract skills and pre-fill your self-ratings.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setResumeMode('paste')}
                className={`rounded-lg px-3 py-2 text-sm ${resumeMode === 'paste' ? 'bg-emerald-600 text-white' : 'border border-slate-600 text-slate-400'}`}
              >
                Paste
              </button>
              <button
                type="button"
                onClick={() => setResumeMode('upload')}
                className={`rounded-lg px-3 py-2 text-sm ${resumeMode === 'upload' ? 'bg-emerald-600 text-white' : 'border border-slate-600 text-slate-400'}`}
              >
                Upload .txt
              </button>
            </div>
            {resumeMode === 'paste' ? (
              <>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste resume or LinkedIn profile text..."
                  rows={5}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder-slate-500 text-sm"
                />
                <button
                  type="button"
                  onClick={handleParseResume}
                  disabled={!resumeText.trim()}
                  className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
                >
                  Parse & pre-fill skills
                </button>
              </>
            ) : (
              <label className="flex flex-col items-center justify-center w-full rounded-lg border-2 border-dashed border-slate-600 bg-slate-900/50 px-6 py-8 cursor-pointer hover:border-violet-500/50">
                <span className="text-slate-400 text-sm mb-1">Click to select .txt file (max 500KB)</span>
                <span className="text-slate-500 text-xs">For PDF: copy-paste text into Paste tab</span>
                <input type="file" accept=".txt,text/plain" onChange={handleResumeFileChange} className="hidden" />
              </label>
            )}
            {resumeError && <p className="text-rose-400 text-sm">{resumeError}</p>}
            {Object.keys(selfRatings).length > 0 && (
              <p className="text-emerald-400 text-sm">Pre-filled {Object.keys(selfRatings).length} skill ratings. Edit below before assessment.</p>
            )}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-100 mb-2">Upload or paste job description</h2>
        <p className="text-slate-500 text-sm mb-4">
          We&apos;ll analyze it to infer the role title and required skills for a tailored assessment.
        </p>

        <div className="flex gap-3 mb-4">
          <button
            type="button"
            onClick={() => setInputMode('paste')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              inputMode === 'paste' ? 'bg-emerald-600 text-white' : 'border border-slate-600 text-slate-400 hover:bg-slate-800'
            }`}
          >
            Paste text
          </button>
          <button
            type="button"
            onClick={() => setInputMode('upload')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              inputMode === 'upload' ? 'bg-emerald-600 text-white' : 'border border-slate-600 text-slate-400 hover:bg-slate-800'
            }`}
          >
            Upload file
          </button>
        </div>

        {inputMode === 'paste' ? (
          <>
            <textarea
              value={pastetedText}
              onChange={(e) => setPastetedText(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={8}
              className="w-full rounded-xl border border-slate-600 bg-slate-800/50 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
            <button
              onClick={handleParse}
              disabled={!pastetedText.trim()}
              className="mt-3 rounded-xl bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Analyze job description
            </button>
          </>
        ) : (
          <div>
            <label className="flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/30 px-6 py-10 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800/50 transition">
              <span className="text-slate-400 text-sm mb-2">Click to select .txt file (max 500KB)</span>
              <input type="file" accept=".txt,text/plain" onChange={handleFileChange} className="hidden" />
            </label>
            {uploadError && <p className="mt-2 text-rose-400 text-sm">{uploadError}</p>}
            {pastetedText && (
              <button
                onClick={handleParse}
                className="mt-3 rounded-xl bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-500 transition"
              >
                Re-analyze
              </button>
            )}
          </div>
        )}
      </div>

      {parsed && (
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
          <h3 className="text-lg font-semibold text-slate-100 mb-4">Inferred custom role</h3>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-400 mb-2">Role name</label>
            <input
              type="text"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="e.g. Senior Frontend Developer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Skill categories (select at least one)
            </label>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat) => (
                <label
                  key={cat}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                    selectedCategories.has(cat)
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                      : 'border-slate-600 bg-slate-800/50 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.has(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="rounded accent-emerald-500"
                  />
                  {CATEGORY_LABELS[cat] ?? cat}
                </label>
              ))}
            </div>
          </div>

          {/* Skill self-ratings - for selected categories */}
          {selectedCategories.size > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-700">
              <label className="block text-sm font-medium text-slate-400 mb-3">
                Your skill self-ratings (1–5) — pre-filled from resume or adjust
              </label>
              <div className="space-y-3">
                {[...selectedCategories].map((cat) => (
                  <div key={cat} className="flex items-center justify-between gap-4">
                    <span className="text-slate-300 text-sm w-40 shrink-0">{CATEGORY_LABELS[cat] ?? cat}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(cat, n)}
                          className={`w-8 h-8 rounded text-sm font-medium transition ${
                            (selfRatings[cat] ?? 0) === n
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-600 text-slate-400 hover:border-slate-500'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleStartAssessment}
            disabled={selectedCategories.size === 0}
            className="mt-6 w-full rounded-xl bg-amber-600 px-6 py-4 font-semibold text-white hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Take assessment for this role →
          </button>
        </div>
      )}
    </div>
  );
}
