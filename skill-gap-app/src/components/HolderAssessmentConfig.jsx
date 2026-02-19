import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { QUESTIONS } from '../data/questions';
import { CATEGORY_LABELS } from '../data/benchmarks';
import { getLevelLabel } from '../data/difficultyLevels';
import {
  saveHolderAssessmentConfig,
  getHolderAssessmentConfig,
  HIRING_LEVELS,
} from '../utils/holderAssessmentConfig';

function flattenQuestions() {
  const flat = [];
  for (const arr of Object.values(QUESTIONS)) {
    if (Array.isArray(arr)) flat.push(...arr);
  }
  return flat;
}

const ALL_QUESTIONS = flattenQuestions();

export default function HolderAssessmentConfig({ onBack }) {
  const currentUser = useAppStore((s) => s.currentUser);
  const holderId = currentUser?.uid || 'anon';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [difficultyLevel, setDifficultyLevel] = useState(2);
  const [selectedCategories, setSelectedCategories] = useState(new Set(['frontend', 'backend']));
  const [customQuestions, setCustomQuestions] = useState([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState(new Set());

  // Custom question form
  const [newQText, setNewQText] = useState('');
  const [newQOpt1, setNewQOpt1] = useState('');
  const [newQOpt2, setNewQOpt2] = useState('');
  const [newQOpt3, setNewQOpt3] = useState('');
  const [newQOpt4, setNewQOpt4] = useState('');
  const [newQCorrect, setNewQCorrect] = useState(0);
  const [newQCategory, setNewQCategory] = useState('frontend');
  const [newQDifficulty, setNewQDifficulty] = useState(2);

  const loadConfig = useCallback(async () => {
    const config = await getHolderAssessmentConfig(holderId);
    if (config) {
      setDifficultyLevel(config.difficultyLevel ?? 2);
      setCustomQuestions(config.customQuestions ?? []);
      setSelectedQuestionIds(new Set(config.selectedQuestionIds ?? []));
      if (config.selectedCategories?.length) {
        setSelectedCategories(new Set(config.selectedCategories));
      }
    }
  }, [holderId]);

  useEffect(() => {
    loadConfig().finally(() => setLoading(false));
  }, [loadConfig]);

  const suggestedQuestions = ALL_QUESTIONS.filter(
    (q) =>
      selectedCategories.has(q.category) &&
      (q.difficulty === difficultyLevel || Math.abs(q.difficulty - difficultyLevel) <= 1)
  );

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const toggleSuggestedQuestion = (id) => {
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addCustomQuestion = () => {
    const opts = [newQOpt1, newQOpt2, newQOpt3, newQOpt4].filter(Boolean);
    if (!newQText.trim() || opts.length < 2) {
      setMessage('Enter question text and at least 2 options.');
      return;
    }
    const id = 'holder-' + holderId + '-' + Date.now();
    setCustomQuestions((prev) => [
      ...prev,
      {
        id,
        text: newQText.trim(),
        options: opts,
        correctIndex: Math.min(newQCorrect, opts.length - 1),
        category: newQCategory,
        difficulty: newQDifficulty,
        explanation: '',
      },
    ]);
    setNewQText('');
    setNewQOpt1('');
    setNewQOpt2('');
    setNewQOpt3('');
    setNewQOpt4('');
    setNewQCorrect(0);
    setMessage('');
  };

  const removeCustomQuestion = (id) => {
    setCustomQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleSave = async () => {
    const total = customQuestions.length + selectedQuestionIds.size;
    if (total < 5) {
      setMessage('Add at least 5 questions (custom + suggested) before saving.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      await saveHolderAssessmentConfig(holderId, {
        difficultyLevel,
        customQuestions,
        selectedQuestionIds: [...selectedQuestionIds],
        selectedCategories: [...selectedCategories],
      });
      setMessage('Assessment config saved. Applicants will use this when taking your assessment.');
    } catch (err) {
      setMessage(err.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const allCategories = Object.keys(CATEGORY_LABELS);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-6 flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-100">Configure Hiring Assessment</h2>
          {onBack && (
            <button onClick={onBack} className="text-slate-500 hover:text-slate-300 text-sm">
              ← Back
            </button>
          )}
        </div>

        <p className="text-slate-400 text-sm mb-6">
          Set the difficulty level for applicants, add your own questions, and select suggested questions from our bank.
        </p>

        {/* Difficulty Level */}
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-6">
          <h3 className="text-lg font-medium text-slate-200 mb-3">Hiring difficulty level</h3>
          <p className="text-slate-500 text-sm mb-4">
            What level of difficulty do you want for hiring applicants?
          </p>
          <div className="flex flex-wrap gap-3">
            {[1, 2, 3].map((level) => (
              <button
                key={level}
                onClick={() => setDifficultyLevel(level)}
                className={`rounded-xl px-6 py-3 font-medium transition ${
                  difficultyLevel === level
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-600 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <span className="block">{HIRING_LEVELS[level].label}</span>
                <span className="text-xs opacity-80">{HIRING_LEVELS[level].description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Add custom questions */}
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-6">
          <h3 className="text-lg font-medium text-slate-200 mb-4">Add your own questions</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Question text</label>
              <input
                type="text"
                value={newQText}
                onChange={(e) => setNewQText(e.target.value)}
                placeholder="e.g. What does REST stand for?"
                className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3 text-slate-100 placeholder-slate-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i}>
                  <label className="block text-sm text-slate-400 mb-1">Option {i}</label>
                  <input
                    type="text"
                    value={[newQOpt1, newQOpt2, newQOpt3, newQOpt4][i - 1]}
                    onChange={(e) => {
                      const arr = [newQOpt1, newQOpt2, newQOpt3, newQOpt4];
                      arr[i - 1] = e.target.value;
                      setNewQOpt1(arr[0]);
                      setNewQOpt2(arr[1]);
                      setNewQOpt3(arr[2]);
                      setNewQOpt4(arr[3]);
                    }}
                    placeholder={`Option ${i}`}
                    className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-slate-100"
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 items-center">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Correct answer</label>
                <select
                  value={newQCorrect}
                  onChange={(e) => setNewQCorrect(Number(e.target.value))}
                  className="rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-slate-100"
                >
                  <option value={0}>Option 1</option>
                  <option value={1}>Option 2</option>
                  <option value={2}>Option 3</option>
                  <option value={3}>Option 4</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Category</label>
                <select
                  value={newQCategory}
                  onChange={(e) => setNewQCategory(e.target.value)}
                  className="rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-slate-100"
                >
                  {allCategories.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Difficulty</label>
                <select
                  value={newQDifficulty}
                  onChange={(e) => setNewQDifficulty(Number(e.target.value))}
                  className="rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-slate-100"
                >
                  {[1, 2, 3].map((d) => (
                    <option key={d} value={d}>
                      {getLevelLabel(d)}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={addCustomQuestion}
                className="mt-6 rounded-lg bg-amber-600 px-5 py-2.5 font-medium text-white hover:bg-amber-500 transition"
              >
                Add question
              </button>
            </div>
          </div>
          {customQuestions.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-700">
              <h4 className="text-sm font-medium text-slate-300 mb-2">Your custom questions ({customQuestions.length})</h4>
              <ul className="space-y-2">
                {customQuestions.map((q) => (
                  <li
                    key={q.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-600 bg-slate-900/50 px-4 py-2"
                  >
                    <span className="text-slate-200 truncate flex-1">{q.text}</span>
                    <span className="text-slate-500 text-sm shrink-0">
                      {CATEGORY_LABELS[q.category]} · {getLevelLabel(q.difficulty)}
                    </span>
                    <button
                      onClick={() => removeCustomQuestion(q.id)}
                      className="text-rose-400 hover:text-rose-300 text-sm"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Suggested questions */}
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-6">
          <h3 className="text-lg font-medium text-slate-200 mb-3">Suggested questions</h3>
          <p className="text-slate-500 text-sm mb-4">
            Select skill categories. We&apos;ll suggest questions at your chosen difficulty level.
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {allCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                  selectedCategories.has(cat)
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-600 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {suggestedQuestions.length === 0 ? (
              <p className="text-slate-500">Select categories above to see suggested questions.</p>
            ) : (
              suggestedQuestions.map((q) => (
                <label
                  key={q.id}
                  className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition ${
                    selectedQuestionIds.has(q.id)
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-600 hover:bg-slate-700/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedQuestionIds.has(q.id)}
                    onChange={() => toggleSuggestedQuestion(q.id)}
                    className="mt-1 rounded accent-emerald-500"
                  />
                  <div>
                    <p className="text-slate-200 text-sm">{q.text}</p>
                    <p className="text-slate-500 text-xs mt-1">
                      {CATEGORY_LABELS[q.category]} · {getLevelLabel(q.difficulty)}
                    </p>
                  </div>
                </label>
              ))
            )}
          </div>
        </div>

        {message && (
          <p
            className={`text-sm mb-4 ${message.startsWith('Failed') || message.includes('at least') ? 'text-rose-400' : 'text-emerald-400'}`}
          >
            {message}
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-xl bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition"
        >
          {saving ? 'Saving...' : 'Save assessment config'}
        </button>
      </div>
    </div>
  );
}
