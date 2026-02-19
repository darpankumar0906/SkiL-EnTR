import { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import {
  createInterviewSchedule,
  getInterviewSchedules,
} from '../utils/interviewSchedules';

export default function HolderScheduleInterviews({ onBack }) {
  const currentUser = useAppStore((s) => s.currentUser);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [durationMin, setDurationMin] = useState(30);
  const [title, setTitle] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const holderId = currentUser?.uid || 'anon';
    getInterviewSchedules(holderId).then(setSchedules).finally(() => setLoading(false));
  }, [currentUser?.uid]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date || !time) {
      setMessage('Please enter date and time.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      await createInterviewSchedule({
        holderId: currentUser?.uid || 'anon',
        holderName: currentUser?.name || 'Holder',
        date,
        time,
        durationMin,
        title: title || 'Interview',
        applicantEmail: applicantEmail.trim(),
      });
      setDate('');
      setTime('');
      setTitle('');
      setApplicantEmail('');
      setMessage('Schedule created.');
      const holderId = currentUser?.uid || 'anon';
      const updated = await getInterviewSchedules(holderId);
      setSchedules(updated);
    } catch (err) {
      setMessage(err.message || 'Failed to create schedule.');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '';
    try {
      return new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return d;
    }
  };

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const upcoming = schedules.filter((s) => s.date >= today || `${s.date} ${s.time || ''}`.trim() >= `${today} ${now.toTimeString().slice(0, 5)}`);

  return (
    <div className="min-h-screen bg-slate-950 p-6">
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-100">Schedule Interviews</h2>
        {onBack && (
          <button
            onClick={onBack}
            className="text-slate-500 hover:text-slate-300 text-sm"
          >
            ← Back
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-6">
        <h3 className="text-lg font-medium text-slate-200 mb-4">Create interview slot</h3>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={today}
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-slate-100 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-slate-100 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Duration (minutes)</label>
            <select
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-slate-100 focus:border-emerald-500"
            >
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Title / Role</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Technical Interview"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-400 mb-1">Assign to applicant (optional)</label>
          <input
            type="email"
            value={applicantEmail}
            onChange={(e) => setApplicantEmail(e.target.value)}
            placeholder="applicant@example.com"
            className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        {message && (
          <p className={`text-sm mb-4 ${message.startsWith('Failed') ? 'text-rose-400' : 'text-emerald-400'}`}>
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-emerald-600 px-6 py-2.5 font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition"
        >
          {saving ? 'Creating...' : 'Create schedule'}
        </button>
      </form>

      <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
        <h3 className="text-lg font-medium text-slate-200 mb-4">Your scheduled interviews</h3>
        {loading ? (
          <p className="text-slate-500">Loading...</p>
        ) : upcoming.length === 0 ? (
          <p className="text-slate-500">No upcoming interviews. Create one above.</p>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-600 bg-slate-900/50 px-4 py-3"
              >
                <div>
                  <span className="font-medium text-slate-200">{s.title || 'Interview'}</span>
                  <span className="text-slate-400 mx-2">•</span>
                  <span className="text-slate-300">{formatDate(s.date)}</span>
                  <span className="text-slate-400 mx-2">at</span>
                  <span className="text-emerald-400">{s.time || '—'}</span>
                  <span className="text-slate-500 text-sm ml-2">({s.durationMin} min)</span>
                </div>
                {s.applicantEmail && (
                  <span className="text-xs text-slate-500">Assigned: {s.applicantEmail}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
    </div>
  );
}
