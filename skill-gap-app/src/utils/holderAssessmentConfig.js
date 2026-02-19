import {
  collection,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, hasFirebaseConfig } from '../lib/firebase';

const LS_KEY_PREFIX = 'skill-gap-holder-config-';

/** Hiring difficulty: 1=Entry, 2=Mid, 3=Senior */
export const HIRING_LEVELS = {
  1: { label: 'Entry Level', description: 'Beginner questions' },
  2: { label: 'Mid Level', description: 'Intermediate questions' },
  3: { label: 'Senior Level', description: 'Expert questions' },
};

/** Save holder assessment config */
export async function saveHolderAssessmentConfig(holderId, config) {
  const payload = {
    holderId,
    difficultyLevel: config.difficultyLevel ?? 2,
    customQuestions: config.customQuestions ?? [],
    selectedQuestionIds: config.selectedQuestionIds ?? [],
    selectedCategories: config.selectedCategories ?? [],
    updatedAt: Date.now(),
  };

  if (hasFirebaseConfig && db) {
    try {
      await setDoc(doc(db, 'holderAssessmentConfigs', holderId), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (e) {
      console.warn('Firestore save failed, using localStorage', e);
    }
  }

  localStorage.setItem(LS_KEY_PREFIX + holderId, JSON.stringify(payload));
  return true;
}

/** Load holder assessment config */
export async function getHolderAssessmentConfig(holderId) {
  if (!holderId) return null;

  if (hasFirebaseConfig && db) {
    try {
      const snap = await getDoc(doc(db, 'holderAssessmentConfigs', holderId));
      if (snap.exists()) return snap.data();
    } catch (e) {
      console.warn('Firestore load failed, using localStorage', e);
    }
  }

  const raw = localStorage.getItem(LS_KEY_PREFIX + holderId);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
