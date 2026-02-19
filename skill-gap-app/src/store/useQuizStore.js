import { create } from 'zustand';

const INITIAL_QUIZ_STATE = {
  currentQuestionIndex: 0,
  questions: [],
  answeredQuestions: [],
  currentDifficulty: 2,
  consecutiveCorrect: 0,
  consecutiveWrong: 0,
};

export const useQuizStore = create((set, get) => ({
  // Flow: home | quiz | results | roadmap | videos | postVideoQuiz | postVideoResults | certificate
  step: 'home',
  selectedRole: null,
  userName: '',
  isProMode: false,

  // Pro assessment: weak categories when < 85%
  weakCategories: [],

  // Video completion: { [videoKey]: true }
  videoCompleted: {},

  // Post-video quiz (re-assessment for weak areas)
  postVideoAnsweredQuestions: [],

  // Quiz state
  currentQuestionIndex: 0,
  questions: [],
  answeredQuestions: [],
  currentDifficulty: 2,
  consecutiveCorrect: 0,
  consecutiveWrong: 0,

  // Computed
  totalQuestions: 18,
  minQuestions: 15,
  maxQuestions: 25,

  // Actions
  setUserName: (name) => set({ userName: name }),
  setProMode: (value) => set({ isProMode: !!value }),

  selectRole: (roleId, initialDifficulty) =>
    set({
      selectedRole: roleId,
      step: 'quiz',
      ...INITIAL_QUIZ_STATE,
      currentDifficulty: initialDifficulty ?? (get().isProMode ? 3 : 2),
      weakCategories: [],
      videoCompleted: {},
      postVideoAnsweredQuestions: [],
    }),

  setQuestions: (questions) => set({ questions }),

  answerQuestion: (questionId, correct, category, difficulty, reviewData) => {
    const { answeredQuestions, consecutiveCorrect, consecutiveWrong, currentDifficulty } = get();
    const newAnswered = [...answeredQuestions, { questionId, correct, category, difficulty, ...reviewData }];
    let newConsecutiveCorrect = correct ? consecutiveCorrect + 1 : 0;
    let newConsecutiveWrong = correct ? 0 : consecutiveWrong + 1;
    let newDifficulty = currentDifficulty;

    // Adaptive logic: correct -> harder, wrong -> easier
    if (correct) {
      if (newConsecutiveCorrect >= 2 && currentDifficulty < 3) newDifficulty = currentDifficulty + 1;
    } else {
      if (currentDifficulty > 1) newDifficulty = currentDifficulty - 1;
    }

    set({
      answeredQuestions: newAnswered,
      consecutiveCorrect: newConsecutiveCorrect,
      consecutiveWrong: newConsecutiveWrong,
      currentDifficulty: newDifficulty,
      currentQuestionIndex: get().currentQuestionIndex + 1,
    });
  },

  finishQuiz: () => set({ step: 'results' }),

  goToRoadmap: () => set({ step: 'roadmap' }),

  // Pro mode: failed (< 85%) -> show videos
  goToVideos: (weakCats) => set({ step: 'videos', weakCategories: weakCats, videoCompleted: {} }),

  markVideoComplete: (videoKey) =>
    set((s) => ({ videoCompleted: { ...s.videoCompleted, [videoKey]: true } })),

  startPostVideoQuiz: () =>
    set({ step: 'postVideoQuiz', postVideoAnsweredQuestions: [], ...INITIAL_QUIZ_STATE, currentDifficulty: 2 }),

  answerPostVideoQuestion: (questionId, correct, category, difficulty, reviewData) => {
    const { postVideoAnsweredQuestions } = get();
    set({ postVideoAnsweredQuestions: [...postVideoAnsweredQuestions, { questionId, correct, category, difficulty, ...reviewData }] });
  },

  finishPostVideoQuiz: () => set({ step: 'postVideoResults' }),

  goToCertificate: () => set({ step: 'certificate' }),

  goHome: () =>
    set({
      step: 'home',
      selectedRole: null,
      userName: '',
      isProMode: false,
      questions: [],
      answeredQuestions: [],
      weakCategories: [],
      videoCompleted: {},
      postVideoAnsweredQuestions: [],
    }),
}));
