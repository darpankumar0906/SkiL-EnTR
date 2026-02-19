import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { RESOURCES } from '../data/resources';
import { getCategoriesForCourse } from '../utils/syllabusParser';

export default function SyllabusRoadmap() {
  const [expandedSem, setExpandedSem] = useState(0);
  const syllabusData = useAppStore((s) => s.syllabusData);
  const setAppStep = useAppStore((s) => s.setAppStep);

  const handleBack = () => setAppStep(null);

  if (!syllabusData?.semesters?.length) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
        <p className="text-slate-400 mb-4">No syllabus data. Upload a syllabus first.</p>
        <button onClick={() => setAppStep('syllabusUpload')} className="rounded-lg bg-emerald-600 px-4 py-2 text-white">
          Upload Syllabus
        </button>
      </div>
    );
  }

  const semesters = syllabusData.semesters;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Your Syllabus Roadmap</h1>
            <p className="text-slate-500 text-sm">Semester-by-semester guide with learning resources</p>
          </div>
          <button
            onClick={handleBack}
            className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition"
          >
            ← Back
          </button>
        </div>

        <div className="space-y-4">
          {semesters.map((sem, idx) => {
            const isExpanded = expandedSem === idx;
            const courses = sem.courses ?? [];
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-700 bg-slate-800/50 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedSem(isExpanded ? -1 : idx)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-700/30 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <h2 className="font-semibold text-slate-100">{sem.title}</h2>
                      <p className="text-sm text-slate-500">
                        {courses.length} {courses.length === 1 ? 'course' : 'courses'}
                      </p>
                    </div>
                  </div>
                  <span className="text-slate-400">{isExpanded ? '▼' : '▶'}</span>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-700 p-4 space-y-4">
                    {courses.map((course, cIdx) => {
                      const categories = getCategoriesForCourse(course);
                      const resourceList = [];
                      categories.forEach((cat) => {
                        (RESOURCES[cat] ?? []).slice(0, 2).forEach((r) => {
                          if (!resourceList.find((x) => x.url === r.url)) resourceList.push(r);
                        });
                      });
                      return (
                        <div key={cIdx} className="rounded-lg border border-slate-600 bg-slate-900/50 p-4">
                          <h3 className="font-medium text-slate-200 mb-2">{course}</h3>
                          {resourceList.length > 0 ? (
                            <ul className="space-y-2">
                              <p className="text-xs text-slate-500 mb-2">Recommended resources:</p>
                              {resourceList.slice(0, 3).map((r, i) => (
                                <li key={i}>
                                  <a
                                    href={r.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-400 hover:underline text-sm"
                                  >
                                    {r.name}
                                  </a>
                                  <span className="text-slate-500 text-xs ml-2">
                                    {r.type} • ~{r.estWeeks} weeks
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-slate-500 text-sm italic">Study materials: Use your course textbook and lecture notes. Search online for topic-specific tutorials.</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-sm text-slate-500 text-center">
          Follow your syllabus semester by semester. Use the recommended resources to supplement your learning.
        </p>
      </div>
    </div>
  );
}
