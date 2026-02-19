import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, hasFirebaseConfig } from '../lib/firebase';

const LS_KEY = 'skill-gap-interview-schedules';

/** Create an interview schedule. Holder only. */
export async function createInterviewSchedule({
  holderId,
  holderName,
  date,
  time,
  durationMin = 30,
  title = '',
  applicantEmail = '',
}) {
  const payload = {
    holderId,
    holderName: holderName || 'Holder',
    date,
    time,
    durationMin,
    title: title || 'Interview',
    applicantEmail: applicantEmail || '',
  };

  if (hasFirebaseConfig && db) {
    try {
      await addDoc(collection(db, 'interviewSchedules'), {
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

/** Fetch all interview schedules (for applicants) or by holderId (for holders). */
export async function getInterviewSchedules(holderId = null) {
  if (hasFirebaseConfig && db) {
    try {
      let q;
      if (holderId) {
        q = query(
          collection(db, 'interviewSchedules'),
          where('holderId', '==', holderId)
        );
      } else {
        q = query(collection(db, 'interviewSchedules'));
      }
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return list
        .filter((s) => s.date)
        .sort((a, b) => {
          const da = `${a.date} ${a.time || '00:00'}`;
          const db2 = `${b.date} ${b.time || '00:00'}`;
          return da.localeCompare(db2);
        });
    } catch (e) {
      console.warn('Firestore query failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  let list = stored;
  if (holderId) {
    list = list.filter((s) => s.holderId === holderId);
  }
  return list
    .filter((s) => s.date)
    .sort((a, b) => {
      const da = `${a.date} ${a.time || '00:00'}`;
      const db2 = `${b.date} ${b.time || '00:00'}`;
      return da.localeCompare(db2);
    });
}

/** Register applicant for a slot. Applicant self-registers from ApplicantInterviewSchedule. */
export async function registerApplicantForSlot(scheduleId, { applicantId, applicantName, applicantEmail }) {
  if (hasFirebaseConfig && db) {
    try {
      await updateDoc(doc(db, 'interviewSchedules', scheduleId), {
        applicantId: applicantId || '',
        applicantName: applicantName || '',
        applicantEmail: applicantEmail || '',
        registeredAt: serverTimestamp(),
      });
      return true;
    } catch (e) {
      console.warn('Firestore update failed, using localStorage', e);
    }
  }

  const stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  const idx = stored.findIndex((s) => s.id === scheduleId || s.id === 'ls-' + scheduleId);
  if (idx >= 0) {
    stored[idx] = {
      ...stored[idx],
      applicantId: applicantId || '',
      applicantName: applicantName || '',
      applicantEmail: applicantEmail || '',
      registeredAt: Date.now(),
    };
    localStorage.setItem(LS_KEY, JSON.stringify(stored));
  }
  return true;
}
