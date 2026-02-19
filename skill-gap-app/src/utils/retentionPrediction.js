/**
 * Client-side retention prediction based on skill gap closure.
 * Simple ML-inspired model: higher scores + fewer gaps = higher predicted retention.
 * No external ML lib - weighted linear combination of assessment signals.
 */

/**
 * Predict retention probability (0-100) from assessment result.
 * Factors: overallScore, gap count, average gap size, gaps meeting benchmark.
 */
export function predictRetentionProbability({ overallScore = 0, gaps = [] }) {
  const scoreWeight = 0.5;
  const gapCountWeight = -0.25;
  const avgGapWeight = -0.25;

  const gapCount = gaps.filter((g) => !g.meetsBenchmark).length;
  const totalGap = gaps
    .filter((g) => !g.meetsBenchmark)
    .reduce((sum, g) => sum + (g.gap ?? 0), 0);
  const avgGap = gapCount > 0 ? totalGap / gapCount : 0;

  // Normalize: score 0-100, gapCount 0-10 (cap), avgGap 0-50 (cap)
  const scoreNorm = Math.min(100, Math.max(0, overallScore)) / 100;
  const gapCountNorm = 1 - Math.min(1, gapCount / 10);
  const avgGapNorm = 1 - Math.min(1, avgGap / 50);

  const raw =
    scoreWeight * scoreNorm +
    gapCountWeight * (1 - gapCountNorm) +
    avgGapWeight * (1 - avgGapNorm);
  const probability = Math.round(100 * Math.max(0, Math.min(1, 0.5 + raw)));
  return probability;
}

/**
 * Hold vs Hire recommendation based on retention prediction.
 * Returns: { action: 'hire'|'hold', confidence, retentionProbability, reasoning }
 */
export function getHoldVsHireInsight({ overallScore, gaps }) {
  const retention = predictRetentionProbability({ overallScore, gaps });
  const gapCount = (gaps || []).filter((g) => !g.meetsBenchmark).length;

  let action = retention >= 60 ? 'hire' : 'hold';
  let confidence = Math.abs(retention - 50) / 50;
  let reasoning = '';

  if (retention >= 75) {
    reasoning = 'Strong skill match. Low gap closure needed. Recommended to hire.';
  } else if (retention >= 60) {
    reasoning = 'Good skill match. Minor gaps may close with onboarding. Consider hiring.';
  } else if (retention >= 40) {
    reasoning = 'Moderate gaps. Consider hold for additional assessment or upskilling track.';
  } else {
    reasoning = 'Significant skill gaps. Recommend hold; suggest learning path before re-assessment.';
  }

  if (gapCount === 0 && overallScore >= 80) {
    action = 'hire';
    confidence = 0.9;
    reasoning = 'All benchmarks met. High predicted retention.';
  }

  return {
    action,
    confidence: Math.round(100 * confidence),
    retentionProbability: retention,
    reasoning,
  };
}
