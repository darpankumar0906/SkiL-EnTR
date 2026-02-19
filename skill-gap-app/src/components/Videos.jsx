import { CATEGORY_LABELS } from '../data/benchmarks';
import { VIDEO_RESOURCES } from '../data/videos';
import { useQuizStore } from '../store/useQuizStore';

export default function Videos() {
  const { selectedRole, weakCategories, videoCompleted, markVideoComplete, startPostVideoQuiz, goHome } = useQuizStore();

  const videoList = weakCategories.flatMap((cat) => {
    const videos = VIDEO_RESOURCES[cat] ?? [];
    return videos.map((v, i) => ({
      ...v,
      category: cat,
      key: `${cat}-${i}`,
    }));
  });

  const completedCount = videoList.filter((v) => videoCompleted[v.key]).length;
  const allCompleted = videoList.length > 0 && completedCount >= videoList.length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Remedial Videos</h1>
            <p className="text-slate-400">Watch these videos to improve your weak areas, then take the re-assessment.</p>
          </div>
          <button onClick={goHome} className="rounded-lg border border-slate-600 px-4 py-2 text-slate-300 hover:bg-slate-800 transition">
            Start Over
          </button>
        </div>

        <div className="space-y-6 mb-8">
          {videoList.map((video) => (
            <div
              key={video.key}
              className={`rounded-xl border border-slate-700 bg-slate-800/50 overflow-hidden transition ${
                videoCompleted[video.key] ? 'border-emerald-500/50' : ''
              }`}
            >
              <div className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-slate-100">{video.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {CATEGORY_LABELS[video.category] || video.category} • {video.duration}
                  </p>
                </div>
                <label className="flex items-center gap-2 shrink-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!videoCompleted[video.key]}
                    onChange={() => markVideoComplete(video.key)}
                    className="rounded accent-emerald-500"
                  />
                  <span className="text-sm text-slate-400">I&apos;ve watched this</span>
                </label>
              </div>
              <div className="aspect-video bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${video.embedId}`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              <div className="p-4 border-t border-slate-700">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline text-sm"
                >
                  Open in YouTube ↗
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 text-center">
          <p className="text-slate-400 mb-4">
            {completedCount} / {videoList.length} videos completed
          </p>
          <button
            onClick={startPostVideoQuiz}
            disabled={!allCompleted}
            className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {allCompleted ? 'Take Re-Assessment →' : 'Complete all videos to unlock re-assessment'}
          </button>
        </div>
      </div>
    </div>
  );
}
