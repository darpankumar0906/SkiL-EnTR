import { useEffect, useState, useCallback } from 'react';
import { QUESTIONS } from '../data/questions';
import { useQuizStore } from '../store/useQuizStore';
import { getNextQuestion, buildPostVideoQuestionsPool } from '../utils/adaptiveQuiz';
import AssessmentProgressBar from './AssessmentProgressBar';
import QuestionTimer from './QuestionTimer';
import ProctoringGuard from './ProctoringGuard';
import { getLevelLabel } from '../data/difficultyLevels';

const MIN_POST_VIDEO = 8;
const MAX_POST_VIDEO = 15;

export default function PostVideoQuiz() {
  const {
    selectedRole,
    weakCategories,
    postVideoAnsweredQuestions,
    answerPostVideoQuestion,
    finishPostVideoQuiz,
    goHome,
  } = useQuizStore();

  const [currentQ, setCurrentQ] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);

  const questionsPool = buildPostVideoQuestionsPool(QUESTIONS[selectedRole] ?? [], weakCategories);
  const answeredIds = new Set(postVideoAnsweredQuestions.map((a) => a.questionId));

  useEffect(() => {
    if (questionsPool.length === 0) return;
    const next = getNextQuestion(questionsPool, answeredIds, 2, MIN_POST_VIDEO, MAX_POST_VIDEO);
    setCurrentQ(next);
    setSelectedOption(null);
  }, [postVideoAnsweredQuestions.length, questionsPool.length]);

  const advanceToNextOrFinish = useCallback((timedOut = false) => {
    if (!currentQ) return;
    const sel = selectedOption;
    const correct = sel === currentQ.correctIndex;
    const reviewData = {
      selectedIndex: sel ?? -1,
      text: currentQ.text,
      options: currentQ.options,
      correctIndex: currentQ.correctIndex,
      explanation: currentQ.explanation,
      timedOut,
    };
    answerPostVideoQuestion(currentQ.id, correct, currentQ.category, currentQ.difficulty, reviewData);

    const count = postVideoAnsweredQuestions.length + 1;
    const canFinish = count >= MIN_POST_VIDEO;
    if (count >= MAX_POST_VIDEO || canFinish) {
      finishPostVideoQuiz();
    } else {
      setSelectedOption(null);
      const nextAnsweredIds = new Set([...answeredIds, currentQ.id]);
      setCurrentQ(getNextQuestion(questionsPool, nextAnsweredIds, 2, MIN_POST_VIDEO, MAX_POST_VIDEO));
    }
  }, [currentQ, selectedOption, postVideoAnsweredQuestions.length, answeredIds, questionsPool, answerPostVideoQuestion, finishPostVideoQuiz]);

  const handleTimerTimeout = useCallback(() => {
    advanceToNextOrFinish(true);
  }, [advanceToNextOrFinish]);

  const handleSubmit = () => {
    if (!currentQ) return;
    advanceToNextOrFinish(false);
  };

  const handleProctoringForceClose = () => {
    finishPostVideoQuiz();
  };

  if (questionsPool.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <p className="text-slate-400 mb-4">No questions available for your weak areas.</p>
        <button onClick={goHome} className="rounded-lg bg-slate-700 px-4 py-2 text-slate-100">
          Start Over
        </button>
      </div>
    );
  }

  if (!currentQ) return null;

  return (
    <ProctoringGuard onForceClose={handleProctoringForceClose}>
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col items-center">
      <div className="w-full max-w-xl">
        <div className="flex justify-between items-center mb-2">
          <p className="text-amber-400 text-sm">Re-Assessment (weak areas)</p>
          <div className="flex items-center gap-3">
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
              (currentQ.difficulty ?? 2) === 1 ? 'bg-emerald-500/20 text-emerald-400' :
              (currentQ.difficulty ?? 2) === 2 ? 'bg-amber-500/20 text-amber-400' :
              'bg-rose-500/20 text-rose-400'
            }`}>
              {getLevelLabel(currentQ.difficulty ?? 2)}
            </span>
            <div className="w-24">
              <QuestionTimer key={currentQ.id} difficulty={currentQ.difficulty ?? 2} onTimeout={handleTimerTimeout} />
            </div>
          </div>
        </div>
        <AssessmentProgressBar
          current={postVideoAnsweredQuestions.length + 1}
          total={MAX_POST_VIDEO}
          label="Question"
        />
        <div className="mb-8" />
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-6">
          <h2 className="text-lg font-medium text-slate-100 mb-6">{currentQ.text}</h2>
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
