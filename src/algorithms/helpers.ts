import type { BarState } from '../types/algorithm';

/**
 * Checks whether an array is sorted in non-decreasing (ascending) order.
 * Used by Binary Search and Sorted Linear Search before searching.
 */
export function isSortedAscending(values: readonly number[]): boolean {
  for (let i = 1; i < values.length; i++) {
    if (values[i] < values[i - 1]) {
      return false;
    }
  }
  return true;
}

/**
 * Builds a fresh BarState array of length `n` initialized to `fill`.
 */
export function createBarStates(n: number, fill: BarState = 'default'): BarState[] {
  return new Array<BarState>(n).fill(fill);
}
