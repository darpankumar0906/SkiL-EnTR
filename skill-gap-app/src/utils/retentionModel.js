/**
 * Simple client-side predictive model for candidate retention.
 * Estimates "Hold vs. Hire" likelihood based on skill gap closure.
 * Uses heuristic scoring (no training data) - interpretable, fast.
 *
 * Differentiates from tools like Equalture by focusing on gap-based
 * retention prediction rather than gamified fit scores.
 */

/**
 * Compute retention score (0-100) from assessment result.
 * Higher score = more likely to retain (gap closure potential).
 *
 * @param {Object} result - { overallScore, gaps }
 * @returns {{ score: number, recommendation: 'hire'|'hold'|'pass', label: string }}
 */
export function predictRetention(result) {
  const overallScore = Number(result.overallScore) ?? 0;
  const gaps = Array.isArray(result.gaps) ? result.gaps : [];

  // Gap closure metric: % of categories meeting benchmark
  const total = gaps.length || 1;
  const meeting = gaps.filter((g) => g.meetsBenchmark).length;
  const gapClosurePct = (meeting / total) * 100;

  // Weighted combination: 60% overall score, 40% gap closure
  const retentionScore = Math.round(0.6 * overallScore + 0.4 * gapClosurePct);

  let recommendation = 'hold';
  let label = 'Hold (develop)';
  if (retentionScore >= 72) {
    recommendation = 'hire';
    label = 'Hire';
  } else if (retentionScore < 45) {
    recommendation = 'pass';
    label = 'Pass';
  }

  return {
    score: Math.min(100, Math.max(0, retentionScore)),
    recommendation,
    label,
  };
}

/**
 * Batch predict retention for multiple results.
 */
export function predictRetentionBatch(results) {
  return results.map((r) => ({
    ...r,
    retention: predictRetention(r),
  }));
}
