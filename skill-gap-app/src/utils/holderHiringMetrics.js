import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, hasFirebaseConfig } from '../lib/firebase';
import { getInterviewSchedules } from './interviewSchedules';
import { getApplicantResultsByApplicantIds, getApplicantResultsByEmail } from './applicantResults';
import { predictRetention } from './retentionModel';

const LS_KEY = 'skill-gap-holder-hire-decisions';

/** Save holder's hire decision (hold/hired/passed) and optional diversity tag.
 *  applicantIdOrEmail can be uid or email for lookup consistency. */
export async function saveHireDecision(holderId, applicantIdOrEmail, { hireStatus, diversityTag }) {
  const applicantId = applicantIdOrEmail || '';
  const payload = {
    holderId,
    applicantId,
    hireStatus: hireStatus || 'hold',
    diversityTag: diversityTag || '',
    updatedAt: Date.now(),
  };

  if (hasFirebaseConfig && db) {
    try {
      await setDoc(doc(db, 'holderHireDecisions', `${holderId}_${applicantId}`), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (e) {
      console.warn('Firestore save failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
  stored[`${holderId}_${applicantId}`] = payload;
  localStorage.setItem(LS_KEY, JSON.stringify(stored));
  return true;
}

/** Load all hire decisions for a holder */
export async function getHireDecisions(holderId) {
  if (!holderId) return {};

  if (hasFirebaseConfig && db) {
    try {
      const q = query(
        collection(db, 'holderHireDecisions'),
        where('holderId', '==', holderId)
      );
      const snap = await getDocs(q);
      const map = {};
      snap.docs.forEach((d) => {
        const data = d.data();
        map[data.applicantId] = data;
      });
      return map;
    } catch (e) {
      console.warn('Firestore load failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
  const map = {};
  Object.entries(stored).forEach(([, val]) => {
    if (val.holderId === holderId) map[val.applicantId] = val;
  });
  return map;
}

/** Compute hiring metrics for a holder */
export async function computeHiringMetrics(holderId) {
  const schedules = await getInterviewSchedules(holderId);
  const decisions = await getHireDecisions(holderId);

  const applicantMap = new Map();
  schedules
    .filter((s) => s.applicantId || s.applicantEmail)
    .forEach((s) => {
      const key = s.applicantId || s.applicantEmail;
      if (!applicantMap.has(key)) {
        applicantMap.set(key, {
          applicantId: s.applicantId,
          applicantName: s.applicantName || s.applicantEmail || 'Unknown',
          applicantEmail: s.applicantEmail || '',
          scheduleId: s.id,
          slotCreatedAt: s.createdAt,
          registeredAt: s.registeredAt,
        });
      }
    });
  const applicants = [...applicantMap.values()];

  const applicantIds = applicants.filter((a) => a.applicantId).map((a) => a.applicantId);
  const applicantEmails = applicants.filter((a) => a.applicantEmail && !a.applicantId).map((a) => a.applicantEmail.toLowerCase());

  const resultsByApplicant = {};
  if (applicantIds.length > 0) {
    const byId = await getApplicantResultsByApplicantIds(applicantIds);
    byId.forEach(({ applicantId, results }) => {
      resultsByApplicant[applicantId] = results;
    });
  }
  for (const email of applicantEmails) {
    if (resultsByApplicant[email]) continue;
    const res = await getApplicantResultsByEmail(email);
    if (res.length > 0) resultsByApplicant[email] = res;
  }

  let totalSkillMatch = 0;
  let countWithResults = 0;
  const retentionScores = [];
  const hireCount = { hire: 0, hold: 0, pass: 0 };
  const diversityTagged = [];
  const timeToAssessDeltas = [];

  applicants.forEach((a) => {
    const id = a.applicantId || a.applicantEmail?.toLowerCase();
    const results = resultsByApplicant[id] || [];
    const latest = results[0];
    const decision = decisions[a.applicantId] || decisions[id] || decisions[a.applicantEmail?.toLowerCase()];

    if (latest) {
      totalSkillMatch += latest.overallScore ?? 0;
      countWithResults += 1;
      retentionScores.push(predictRetention(latest));
      if (latest.createdAt) {
        const reg = a.registeredAt?.toMillis?.() ?? a.registeredAt;
        if (reg) {
          const created = latest.createdAt?.toMillis?.() ?? latest.createdAt ?? Date.now();
          timeToAssessDeltas.push((created - reg) / (1000 * 60 * 60 * 24));
        }
      }
    }

    if (decision) {
      const status = decision.hireStatus || 'hold';
      hireCount[status] = (hireCount[status] || 0) + 1;
      if (decision.diversityTag) diversityTagged.push(decision);
    }
  });

  const avgSkillMatch = countWithResults > 0 ? Math.round(totalSkillMatch / countWithResults) : 0;
  const avgTimeToAssess = timeToAssessDeltas.length > 0
    ? Math.round(timeToAssessDeltas.reduce((a, b) => a + b, 0) / timeToAssessDeltas.length)
    : null;

  const hirePct = (hireCount.hire || 0) / Math.max(1, applicants.length) * 100;
  const holdPct = (hireCount.hold || 0) / Math.max(1, applicants.length) * 100;
  const diversityInPipeline = applicants.length > 0
    ? Math.round((diversityTagged.length / applicants.length) * 100)
    : 0;

  const avgRetentionScore = retentionScores.length > 0
    ? Math.round(retentionScores.reduce((s, r) => s + r.score, 0) / retentionScores.length)
    : null;

  return {
    totalApplicants: applicants.length,
    applicantsWithResults: countWithResults,
    avgSkillMatch,
    avgTimeToAssess,
    hireCount,
    hirePct,
    holdPct,
    diversityTaggedCount: diversityTagged.length,
    diversityInPipeline,
    avgRetentionScore,
    retentionPredictions: retentionScores,
  };
}
