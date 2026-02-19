import { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { computeHiringMetrics } from '../utils/holderHiringMetrics';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function HolderHiringDashboard({ onBack }) {
  const currentUser = useAppStore((s) => s.currentUser);
  const holderId = currentUser?.uid || 'anon';
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    computeHiringMetrics(holderId).then(setMetrics).finally(() => setLoading(false));
  }, [holderId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-6 flex items-center justify-center">
        <p className="text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  if (!metrics || metrics.totalApplicants === 0) {
    return (
      <div className="min-h-screen bg-slate-950 p-6">
        <div className="max-w-4xl mx-auto">
          {onBack && (
            <button onClick={onBack} className="text-slate-500 hover:text-slate-300 text-sm mb-6">
              ← Back
            </button>
          )}
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-12 text-center">
            <h2 className="text-xl font-semibold text-slate-100 mb-2">Hiring Dashboard</h2>
            <p className="text-slate-500">
              No applicants yet. Schedule interviews and have applicants register to see hiring metrics, Hold vs. Hire insights, and diversity tracking.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const hireChartData = {
    labels: ['Hire', 'Hold', 'Pass'],
    datasets: [
      {
        data: [metrics.hireCount.hire || 0, metrics.hireCount.hold || 0, metrics.hireCount.pass || 0],
        backgroundColor: ['rgb(16, 185, 129)', 'rgb(245, 158, 11)', 'rgb(148, 163, 184)'],
        borderWidth: 0,
      },
    ],
  };

  const metricsChartData = {
    labels: ['Avg Skill Match', 'Retention Score', 'Diversity in Pipeline'],
    datasets: [
      {
        label: 'Score %',
        data: [
          metrics.avgSkillMatch,
          metrics.avgRetentionScore ?? 0,
          metrics.diversityInPipeline,
        ],
        backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(99, 102, 241, 0.8)', 'rgba(236, 72, 153, 0.8)'],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Hiring Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">
              Hold vs. Hire insights • Hiring metrics • Diversity tracking
            </p>
          </div>
          {onBack && (
            <button onClick={onBack} className="text-slate-500 hover:text-slate-300 text-sm">
              ← Back
            </button>
          )}
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <p className="text-slate-500 text-sm">Avg. Skill Match</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{metrics.avgSkillMatch}%</p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <p className="text-slate-500 text-sm">Time to Assess</p>
            <p className="text-2xl font-bold text-violet-400 mt-1">
              {metrics.avgTimeToAssess != null ? `${metrics.avgTimeToAssess}d` : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <p className="text-slate-500 text-sm">Retention Score</p>
            <p className="text-2xl font-bold text-amber-400 mt-1">
              {metrics.avgRetentionScore != null ? `${metrics.avgRetentionScore}%` : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <p className="text-slate-500 text-sm">Diversity in Pipeline</p>
            <p className="text-2xl font-bold text-pink-400 mt-1">{metrics.diversityInPipeline}%</p>
          </div>
        </div>

        {/* Hold vs. Hire insights */}
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-100 mb-2">Hold vs. Hire Insights</h2>
          <p className="text-slate-500 text-sm mb-4">
            Predictive retention scores based on skill gap closure. Higher scores suggest stronger retention likelihood.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="h-48">
              <Doughnut
                data={hireChartData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: '#94a3b8' } },
                  },
                }}
              />
            </div>
            <div className="space-y-2">
              <p className="text-slate-400 text-sm">
                <span className="text-emerald-400 font-medium">Hire:</span> Ready to hire (retention score ≥72%)
              </p>
              <p className="text-slate-400 text-sm">
                <span className="text-amber-400 font-medium">Hold:</span> Consider for development (45–72%)
              </p>
              <p className="text-slate-400 text-sm">
                <span className="text-slate-400 font-medium">Pass:</span> Below threshold (&lt;45%)
              </p>
              <p className="text-slate-500 text-xs mt-4">
                Tag applicants in Applicant Profiles to update these counts.
              </p>
            </div>
          </div>
        </div>

        {/* Diversity holding */}
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-100 mb-2">Diversity & Inclusion Tracking</h2>
          <p className="text-slate-500 text-sm mb-4">
            Track inclusive hiring. Tag applicants for D&I in Applicant Profiles to measure diversity in your pipeline.
          </p>
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-pink-500/10 border border-pink-500/30 px-4 py-3">
              <p className="text-pink-400 font-medium">{metrics.diversityTaggedCount} applicants</p>
              <p className="text-slate-400 text-sm">tagged for diversity tracking</p>
            </div>
            <p className="text-slate-500 text-sm max-w-md">
              Use the diversity tag when reviewing applicants to build inclusive hiring metrics—gaps many tools miss.
            </p>
          </div>
        </div>

        {/* Metrics chart */}
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">Hiring Metrics</h2>
          <div className="h-48">
            <Bar
              data={metricsChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: { min: 0, max: 100, ticks: { color: '#94a3b8' } },
                  x: { ticks: { color: '#94a3b8' } },
                },
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
