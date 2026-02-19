/**
 * Adaptive quiz logic: select next question based on performance and difficulty
 */

export function getNextQuestion(questionsPool, answeredIds, currentDifficulty, minQuestions, maxQuestions) {
  const unanswered = questionsPool.filter((q) => !answeredIds.has(q.id));
  if (unanswered.length === 0) return null;

  // Prefer questions at current difficulty, then nearby
  const atDifficulty = unanswered.filter((q) => q.difficulty === currentDifficulty);
  const nearby = unanswered.filter((q) => Math.abs(q.difficulty - currentDifficulty) === 1);
  const pool = atDifficulty.length > 0 ? atDifficulty : nearby.length > 0 ? nearby : unanswered;

  // Random pick from pool
  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildQuestionsPool(questionsByRole, roleCategories) {
  return questionsByRole.filter((q) => roleCategories.includes(q.category));
}

/** For Pro mode: prefer difficulty 2-3 only */
export function buildProQuestionsPool(questionsByRole, roleCategories) {
  return questionsByRole.filter((q) => roleCategories.includes(q.category) && q.difficulty >= 2);
}

/** For post-video assessment: only weak categories */
export function buildPostVideoQuestionsPool(questionsByRole, weakCategories) {
  return questionsByRole.filter((q) => weakCategories.includes(q.category));
}

/** For custom role: pull questions from all roles matching given categories */
export function buildCustomRoleQuestionsPool(allQuestionsByRole, categories) {
  if (!categories || categories.length === 0) return [];
  const flat = [];
  for (const questions of Object.values(allQuestionsByRole)) {
    if (Array.isArray(questions)) flat.push(...questions);
  }
  return flat.filter((q) => categories.includes(q.category));
}

/** For holder assessment: custom questions + selected bank questions, filtered by categories */
export function buildHolderQuestionsPool(holderConfig, allQuestionsByRole, categories) {
  if (!holderConfig || !categories?.length) return [];
  const custom = (holderConfig.customQuestions || []).filter((q) => categories.includes(q.category));
  const flat = [];
  for (const questions of Object.values(allQuestionsByRole)) {
    if (Array.isArray(questions)) flat.push(...questions);
  }
  const selected = flat.filter(
    (q) =>
      categories.includes(q.category) &&
      (holderConfig.selectedQuestionIds || []).includes(q.id)
  );
  return [...custom, ...selected];
}

/** For daily assessment: 15 random questions from all roles */
export function buildDailyQuestionsPool(allQuestionsByRole) {
  const flat = [];
  for (const questions of Object.values(allQuestionsByRole)) {
    if (Array.isArray(questions)) flat.push(...questions);
  }
  const shuffled = [...flat].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 15);
}

/** Overall score as average of category scores (for Pro pass threshold) */
export function computeOverallScore(scores) {
  const vals = Object.values(scores).filter((v) => v !== undefined && !Number.isNaN(v));
  if (vals.length === 0) return 0;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function computeCategoryScores(answeredQuestions, roleCategories) {
  const byCategory = {};
  roleCategories.forEach((cat) => {
    byCategory[cat] = { correct: 0, total: 0 };
  });
  answeredQuestions.forEach(({ correct, category }) => {
    if (byCategory[category] !== undefined) {
      byCategory[category].total += 1;
      if (correct) byCategory[category].correct += 1;
    }
  });
  const scores = {};
  Object.entries(byCategory).forEach(([cat, { correct, total }]) => {
    scores[cat] = total > 0 ? Math.round((correct / total) * 100) : 0;
  });
  return scores;
}

export function computeGapAnalysis(scores, benchmarks) {
  return Object.entries(scores).map(([category, score]) => ({
    category,
    score,
    benchmark: benchmarks[category] ?? 70,
    gap: Math.max(0, (benchmarks[category] ?? 70) - score),
    meetsBenchmark: score >= (benchmarks[category] ?? 70),
  }));
}

export function sortGapsByPriority(gaps) {
  return [...gaps].sort((a, b) => b.gap - a.gap);
}
