import type { AlgorithmId } from '../types/algorithm';

export type ComplexityCurveId = 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)';

/**
 * Computes the exact median of a non-empty array of numbers.
 * Sorts a copy so the caller's array is never mutated.
 */
export function computeMedian(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Evaluates raw theoretical growth f(n) before constant-factor scaling.
 */
export function evaluateGrowthFunction(
  curve: ComplexityCurveId,
  n: number,
): number {
  if (n <= 0) return 0;
  switch (curve) {
    case 'O(log n)':
      return Math.max(1, Math.log2(n));
    case 'O(n)':
      return n;
    case 'O(n log n)':
      return n * Math.max(1, Math.log2(n));
    case 'O(n²)':
      return n * n;
  }
}

/**
 * Default theoretical average-case complexity curve for each algorithm.
 */
export const DEFAULT_COMPLEXITY_CURVE: Record<AlgorithmId, ComplexityCurveId> =
  {
    bubble: 'O(n²)',
    selection: 'O(n²)',
    insertion: 'O(n²)',
    'binary-insertion': 'O(n²)',
    merge: 'O(n log n)',
    quick: 'O(n log n)',
    linear: 'O(n)',
    'sorted-linear': 'O(n)',
    binary: 'O(log n)',
  };

/**
 * Fits a constant scalar `c` via least-squares (min sum (y_i - c*f(n_i))^2)
 * so the theoretical curve c * f(n) sits cleanly on the measured millisecond scale.
 */
export function fitTheoreticalCurve(
  points: { n: number; medianMs: number }[],
  curve: ComplexityCurveId,
): { n: number; value: number }[] {
  if (points.length === 0) return [];

  let numerator = 0;
  let denominator = 0;
  for (const pt of points) {
    const fVal = evaluateGrowthFunction(curve, pt.n);
    numerator += pt.medianMs * fVal;
    denominator += fVal * fVal;
  }

  const scale = denominator > 0 ? numerator / denominator : 0;
  return points.map((pt) => ({
    n: pt.n,
    value: scale * evaluateGrowthFunction(curve, pt.n),
  }));
}
