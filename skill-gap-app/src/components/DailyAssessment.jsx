import { useEffect, useState, useCallback } from 'react';
import { QUESTIONS } from '../data/questions';
import { getNextQuestion, buildDailyQuestionsPool } from '../utils/adaptiveQuiz';
import { useDailyStore } from '../store/useDailyStore';
import { useAppStore } from '../store/useAppStore';
import AssessmentProgressBar from './AssessmentProgressBar';
import QuestionTimer from './QuestionTimer';
import ProctoringGuard from './ProctoringGuard';
import { getLevelLabel } from '../data/difficultyLevels';
import { DAILY_TOTAL } from '../store/useDailyStore';

export default function DailyAssessment() {
  const [questionsPool, setQuestionsPool] = useState([]);
  const [currentQ, setCurrentQ] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);

  const {
    dailyAnsweredQuestions,
    answerDailyQuestion,
    setDailyQuestionsPool,
    resetDaily,
    getDailyScore,
  } = useDailyStore();
  const setAppStep = useAppStore((s) => s.setAppStep);
  const currentUser = useAppStore((s) => s.currentUser);

  useEffect(() => {
    const pool = buildDailyQuestionsPool(QUESTIONS);
    setQuestionsPool(pool);
    setDailyQuestionsPool(pool);
  }, [setDailyQuestionsPool]);

  useEffect(() => {
    if (questionsPool.length === 0) return;
    const answeredIds = new Set(dailyAnsweredQuestions.map((a) => a.questionId));
    const next = getNextQuestion(questionsPool, answeredIds, 2, DAILY_TOTAL, DAILY_TOTAL);
    setCurrentQ(next);
    setSelectedOption(null);
  }, [dailyAnsweredQuestions.length, questionsPool]);

  const advanceToNextOrFinish = useCallback(() => {
    if (!currentQ) return;
    const sel = selectedOption;
    const correct = sel === currentQ.correctIndex;
    const reviewData = {
      selectedIndex: sel ?? -1,
      text: currentQ.text,
      options: currentQ.options,
      correctIndex: currentQ.correctIndex,
      explanation: currentQ.explanation,
      timedOut: false,
    };
    answerDailyQuestion(currentQ.id, correct, currentQ.category, currentQ.difficulty, reviewData);

    const count = dailyAnsweredQuestions.length + 1;
    if (count >= DAILY_TOTAL) {
      setAppStep('dailyResults');
    } else {
      setSelectedOption(null);
      const answeredIds = new Set([...dailyAnsweredQuestions.map((a) => a.questionId), currentQ.id]);
      setCurrentQ(getNextQuestion(questionsPool, answeredIds, 2, DAILY_TOTAL, DAILY_TOTAL));
    }
  }, [currentQ, selectedOption, dailyAnsweredQuestions, questionsPool, answerDailyQuestion, setAppStep]);

  const handleTimerTimeout = useCallback(() => {
    const sel = selectedOption;
    const correct = sel === currentQ?.correctIndex;
    const reviewData = {
      selectedIndex: sel ?? -1,
      text: currentQ?.text,
      options: currentQ?.options,
      correctIndex: currentQ?.correctIndex,
      explanation: currentQ?.explanation,
      timedOut: true,
    };
    if (currentQ) {
      answerDailyQuestion(currentQ.id, correct, currentQ.category, currentQ.difficulty, reviewData);
    }
    const count = dailyAnsweredQuestions.length + 1;
    if (count >= DAILY_TOTAL) {
      setAppStep('dailyResults');
    } else {
      setSelectedOption(null);
      const answeredIds = new Set([...dailyAnsweredQuestions.map((a) => a.questionId), currentQ?.id].filter(Boolean));
      setCurrentQ(getNextQuestion(questionsPool, answeredIds, 2, DAILY_TOTAL, DAILY_TOTAL));
    }
  }, [currentQ, selectedOption, dailyAnsweredQuestions, questionsPool, answerDailyQuestion, setAppStep]);

  const handleSubmit = () => {
    if (!currentQ) return;
    advanceToNextOrFinish();
  };

  const handleProctoringForceClose = () => {
    setAppStep('dailyResults');
  };

  // Require sign-in for daily assessment
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <p className="text-slate-400 mb-4">Sign in to take the daily assessment.</p>
        <button onClick={() => setAppStep(null)} className="rounded-lg bg-slate-700 px-4 py-2 text-slate-100">
          ← Back
        </button>
      </div>
    );
  }

  if (questionsPool.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  if (!currentQ) return null;

  return (
    <ProctoringGuard onForceClose={handleProctoringForceClose}>
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col items-center">
      <div className="w-full max-w-xl">
        <div className="flex justify-between items-center mb-2">
          <p className="text-amber-400 text-sm">📝 Daily Assessment</p>
          <div className="flex items-center gap-3">
            <span
              className={`px-2 py-0.5 rounded text-xs font-medium ${
                (currentQ.difficulty ?? 2) === 1 ? 'bg-emerald-500/20 text-emerald-400' :
                (currentQ.difficulty ?? 2) === 2 ? 'bg-amber-500/20 text-amber-400' :
                'bg-rose-500/20 text-rose-400'
              }`}
            >
              {getLevelLabel(currentQ.difficulty ?? 2)}
            </span>
            <div className="w-24">
              <QuestionTimer key={currentQ.id} difficulty={currentQ.difficulty ?? 2} onTimeout={handleTimerTimeout} />
            </div>
          </div>
        </div>
        <AssessmentProgressBar
          current={dailyAnsweredQuestions.length + 1}
          total={DAILY_TOTAL}
          label="Question"
        />
        <div className="mb-8" />
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-6">
          <h2 className="text-lg font-medium text-slate-100 mb-6">{currentQ.text}</h2>
          {currentQ.codeBlock && (
            <pre className="mb-6 rounded-lg bg-slate-900 border border-slate-600 p-4 overflow-x-auto text-sm text-emerald-200 font-mono whitespace-pre">
              <code>{currentQ.codeBlock}</code>
            </pre>
          )}
          <div className="space-y-3">
            {currentQ.options.map((opt, i) => (
              <label
                key={i}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition ${
                  selectedOption === i ? 'border-emerald-500 bg-emerald-500/20' : 'border-slate-600 hover:border-slate-500 bg-slate-800/50'
                }`}
              >
                <input type="radio" name="option" checked={selectedOption === i} onChange={() => setSelectedOption(i)} className="accent-emerald-500" />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </div>
        <button
          onClick={handleSubmit}
          disabled={selectedOption === null}
          className="w-full rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Submit
        </button>
      </div>
    </div>
    </ProctoringGuard>
  );
}
