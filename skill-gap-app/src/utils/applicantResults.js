import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db, hasFirebaseConfig } from '../lib/firebase';

const LS_KEY = 'skill-gap-applicant-results';

/** Save applicant assessment result (custom role / skill gap assessment). */
export async function saveApplicantResult({
  applicantId,
  applicantName,
  applicantEmail,
  roleId,
  roleName,
  scores,
  gaps,
  overallScore,
  answeredQuestions,
  selfRatings,
}) {
  const payload = {
    applicantId: applicantId || '',
    applicantName: applicantName || 'Applicant',
    applicantEmail: (applicantEmail || '').toLowerCase().trim(),
    roleId: roleId || 'custom',
    roleName: roleName || 'Custom Role',
    scores: scores || {},
    gaps: gaps || [],
    overallScore: overallScore ?? 0,
    answeredQuestions: answeredQuestions || [],
    selfRatings: selfRatings || {},
  };

  if (hasFirebaseConfig && db) {
    try {
      await addDoc(collection(db, 'applicantResults'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      return true;
    } catch (e) {
      console.warn('Firestore save failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  stored.push({ ...payload, id: 'ls-' + Date.now(), createdAt: Date.now() });
  localStorage.setItem(LS_KEY, JSON.stringify(stored));
  return true;
}

/** Fetch assessment results for a list of applicant IDs or emails (for holder view). */
export async function getApplicantResultsByApplicantIds(applicantIds) {
  if (!applicantIds?.length) return [];

  const uniqueIds = [...new Set(applicantIds)];

  if (hasFirebaseConfig && db) {
    try {
      const results = [];
      for (const aid of uniqueIds) {
        const q = query(
          collection(db, 'applicantResults'),
          where('applicantId', '==', aid)
        );
        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? b.createdAt ?? 0) - (a.createdAt?.toMillis?.() ?? a.createdAt ?? 0));
        if (list.length > 0) results.push({ applicantId: aid, results: list });
      }
      return results;
    } catch (e) {
      console.warn('Firestore query failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  const byApplicant = {};
  stored.forEach((r) => {
    const aid = r.applicantId;
    if (uniqueIds.includes(aid)) {
      if (!byApplicant[aid]) byApplicant[aid] = [];
      byApplicant[aid].push(r);
    }
  });
  Object.keys(byApplicant).forEach((aid) => {
    byApplicant[aid].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  });
  return uniqueIds
    .filter((aid) => byApplicant[aid]?.length)
    .map((aid) => ({ applicantId: aid, results: byApplicant[aid] }));
}

/** Fetch assessment results by applicant email (for holder-assigned slots). */
export async function getApplicantResultsByEmail(applicantEmail) {
  if (!applicantEmail) return [];
  const normalized = String(applicantEmail).toLowerCase().trim();

  if (hasFirebaseConfig && db) {
    try {
      const q = query(
        collection(db, 'applicantResults'),
        where('applicantEmail', '==', normalized)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt?.toMillis?.() ?? b.createdAt ?? 0) - (a.createdAt?.toMillis?.() ?? a.createdAt ?? 0));
      return list;
    } catch (e) {
      console.warn('Firestore query failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  return stored
    .filter((r) => String(r.applicantEmail || '').toLowerCase() === normalized)
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}
