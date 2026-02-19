import { create } from 'zustand';

const DAILY_TOTAL = 15;

export const useDailyStore = create((set, get) => ({
  dailyAnsweredQuestions: [],
  dailyQuestionsPool: [],

  setDailyQuestionsPool: (pool) => set({ dailyQuestionsPool: pool }),

  answerDailyQuestion: (questionId, correct, category, difficulty, reviewData) => {
    const { dailyAnsweredQuestions } = get();
    set({
      dailyAnsweredQuestions: [
        ...dailyAnsweredQuestions,
        { questionId, correct, category, difficulty, ...reviewData },
      ],
    });
  },

  resetDaily: () =>
    set({
      dailyAnsweredQuestions: [],
      dailyQuestionsPool: [],
    }),

  getDailyScore: () => {
    const { dailyAnsweredQuestions } = get();
    const correct = dailyAnsweredQuestions.filter((a) => a.correct).length;
    return { correct, total: DAILY_TOTAL, pct: DAILY_TOTAL > 0 ? Math.round((correct / DAILY_TOTAL) * 100) : 0 };
  },
}));

export { DAILY_TOTAL };
