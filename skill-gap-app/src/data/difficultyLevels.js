/**
 * Question difficulty levels: Beginner, Intermediate, Expert
 * Maps to difficulty 1, 2, 3 in questions
 * Timer (seconds) per level: more time for easier questions
 */
export const DIFFICULTY_LEVELS = {
  1: { label: 'Beginner', timerSeconds: 60 },
  2: { label: 'Intermediate', timerSeconds: 45 },
  3: { label: 'Expert', timerSeconds: 30 },
};

export function getLevelLabel(difficulty) {
  return DIFFICULTY_LEVELS[difficulty]?.label ?? 'Intermediate';
}

export function getTimerSeconds(difficulty) {
  return DIFFICULTY_LEVELS[difficulty]?.timerSeconds ?? 45;
}
