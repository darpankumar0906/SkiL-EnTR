import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db, hasFirebaseConfig } from '../lib/firebase';

const LS_KEY = 'skill-gap-daily-scores';

function getToday() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

/** Save daily score. Uses Firestore if configured, else localStorage. */
export async function saveDailyScore({ userId, userName, score, total }) {
  const date = getToday();
  const payload = { userId, userName: userName || 'Anonymous', score, total, date };

  if (hasFirebaseConfig && db) {
    try {
      await addDoc(collection(db, 'dailyScores'), {
        ...payload,
        timestamp: serverTimestamp(),
      });
      return true;
    } catch (e) {
      console.warn('Firestore save failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  stored.push({ ...payload, timestamp: Date.now() });
  localStorage.setItem(LS_KEY, JSON.stringify(stored));
  return true;
}

/** Fetch today's scores, sorted by score desc. */
export async function getTodayRankings() {
  const date = getToday();

  if (hasFirebaseConfig && db) {
    try {
      const q = query(
        collection(db, 'dailyScores'),
        where('date', '==', date)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return list.sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 50);
    } catch (e) {
      console.warn('Firestore query failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  return stored
    .filter((s) => s.date === date)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 50);
}
