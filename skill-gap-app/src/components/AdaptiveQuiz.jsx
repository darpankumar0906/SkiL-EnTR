import { useEffect, useState, useCallback } from 'react';
import { QUESTIONS, ROLES } from '../data/questions';
import { useQuizStore } from '../store/useQuizStore';
import { useAppStore } from '../store/useAppStore';
import { getNextQuestion, buildQuestionsPool, buildProQuestionsPool, buildCustomRoleQuestionsPool, buildHolderQuestionsPool } from '../utils/adaptiveQuiz';
import AssessmentProgressBar from './AssessmentProgressBar';
import InfoTooltip from './InfoTooltip';
import QuestionTimer from './QuestionTimer';
import ProctoringGuard from './ProctoringGuard';
import { TERM_DEFINITIONS } from '../data/termDefinitions';
import { getLevelLabel } from '../data/difficultyLevels';

export default function AdaptiveQuiz() {
  const {
    selectedRole,
    answeredQuestions,
    answerQuestion,
    currentQuestionIndex,
    currentDifficulty,
    finishQuiz,
    totalQuestions,
    minQuestions,
    maxQuestions,
    isProMode,
  } = useQuizStore();

  const [currentQ, setCurrentQ] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const customRole = useAppStore((s) => s.customRole);
  const holderAssessmentForApplicant = useAppStore((s) => s.holderAssessmentForApplicant);
  const role = selectedRole === 'custom' ? customRole : ROLES.find((r) => r.id === selectedRole);
  const questionsPool = selectedRole === 'custom' && customRole
    ? (holderAssessmentForApplicant?.config
        ? buildHolderQuestionsPool(holderAssessmentForApplicant.config, QUESTIONS, customRole.categories)
        : buildCustomRoleQuestionsPool(QUESTIONS, customRole.categories))
    : role
      ? (isProMode ? buildProQuestionsPool(QUESTIONS[selectedRole] ?? [], role.categories) : buildQuestionsPool(QUESTIONS[selectedRole] ?? [], role.categories))
      : [];
  const answeredIds = new Set(answeredQuestions.map((a) => a.questionId));

  useEffect(() => {
    if (questionsPool.length === 0) return;
    const next = getNextQuestion(questionsPool, answeredIds, currentDifficulty, minQuestions, maxQuestions);
    setCurrentQ(next);
    setSelectedOption(null);
  }, [currentQuestionIndex, currentDifficulty, questionsPool.length, answeredQuestions.length]);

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
      codeBlock: currentQ.codeBlock,
      timedOut,
    };
    answerQuestion(currentQ.id, correct, currentQ.category, currentQ.difficulty, reviewData);

    const count = answeredQuestions.length + 1;
    const canFinish = count >= minQuestions;
    const shouldFinish = count >= maxQuestions || canFinish;
    if (shouldFinish) {
      finishQuiz();
    } else {
      setSelectedOption(null);
      const nextAnsweredIds = new Set([...answeredIds, currentQ.id]);
      setCurrentQ(getNextQuestion(questionsPool, nextAnsweredIds, currentDifficulty, minQuestions, maxQuestions));
    }
  }, [currentQ, selectedOption, answeredQuestions.length, answeredIds, questionsPool, currentDifficulty, minQuestions, maxQuestions, answerQuestion, finishQuiz]);

  const handleTimerTimeout = useCallback(() => {
    advanceToNextOrFinish(true);
  }, [advanceToNextOrFinish]);

  const handleSubmit = () => {
    if (!currentQ) return;
    advanceToNextOrFinish();
  };

  const handleProctoringForceClose = () => {
    finishQuiz();
  };

  if (!role || questionsPool.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-slate-400">Loading quiz...</p>
      </div>
    );
  }

  if (!currentQ) return null;

  return (
    <ProctoringGuard onForceClose={handleProctoringForceClose}>
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col items-center">
      <div className="w-full max-w-xl">
        <div className="flex justify-between items-center text-sm mb-2">
          <span>
            {isProMode && <span className="text-amber-400 mr-2">⭐ Pro Assessment</span>}
            <InfoTooltip term="Level" definition={TERM_DEFINITIONS.difficulty}>
              <span className={`px-2 py-0.5 rounded text-xs font-medium cursor-help ${
                (currentQ.difficulty ?? 2) === 1 ? 'bg-emerald-500/20 text-emerald-400' :
                (currentQ.difficulty ?? 2) === 2 ? 'bg-amber-500/20 text-amber-400' :
                'bg-rose-500/20 text-rose-400'
              }`}>
                {getLevelLabel(currentQ.difficulty ?? 2)}
              </span>
            </InfoTooltip>
          </span>
          <div className="w-24">
            <QuestionTimer key={currentQ.id} difficulty={currentQ.difficulty ?? 2} onTimeout={handleTimerTimeout} />
          </div>
        </div>
        <AssessmentProgressBar
          current={answeredQuestions.length + 1}
          total={totalQuestions}
          label="Question"
        />
        <div className="mb-8" />

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-6">
          <h2 className="text-lg font-medium text-slate-100 mb-4">{currentQ.text}</h2>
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
                  selectedOption === i
                    ? 'border-emerald-500 bg-emerald-500/20'
                    : 'border-slate-600 hover:border-slate-500 bg-slate-800/50'
                }`}
              >
                <input
                  type="radio"
                  name="option"
                  checked={selectedOption === i}
                  onChange={() => setSelectedOption(i)}
                  className="accent-emerald-500"
                />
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
