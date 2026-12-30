import type { AlgorithmId, AlgorithmTheory } from '../types/algorithm';

/**
 * Educational Big-O complexity, stability, space usage, and practical trade-offs
 * for all 9 sorting and searching algorithms.
 */
export const THEORY_DATA: Record<AlgorithmId, AlgorithmTheory> = {
  bubble: {
    bestTime: 'O(n)',
    averageTime: 'O(n²)',
    worstTime: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: true,
    inPlace: true,
    whenToUse:
      'Small datasets, teaching pass-by-pass adjacent comparison invariants, or nearly sorted arrays where the early-exit flag stops after one linear pass.',
    pros: [
      'Simple control flow to trace and verify',
      'O(1) auxiliary space (in-place)',
      'Stable: equal elements preserve relative order',
      'Detects already-sorted arrays in O(n) via early exit',
    ],
    cons: [
      'Quadratic O(n²) comparisons and swaps on random or reversed inputs',
      'High swap count compared to Selection Sort or Insertion Sort',
      'Impractical for large arrays',
    ],
  },
  selection: {
    bestTime: 'O(n²)',
    averageTime: 'O(n²)',
    worstTime: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: false,
    inPlace: true,
    whenToUse:
      'Small arrays when memory writes/swaps are costly, since Selection Sort performs at most n - 1 swaps regardless of initial order.',
    pros: [
      'At most n - 1 swaps total (minimal writes)',
      'O(1) extra memory (in-place)',
      'Predictable comparison count across all inputs',
    ],
    cons: [
      'Always takes O(n²) comparisons — no early exit on sorted input',
      'Not stable in standard swap form',
      'Poor cache performance compared to Insertion Sort on nearly sorted data',
    ],
  },
  insertion: {
    bestTime: 'O(n)',
    averageTime: 'O(n²)',
    worstTime: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: true,
    inPlace: true,
    whenToUse:
      'Small arrays (often n <= 32), streaming data arriving one element at a time, or nearly sorted datasets where shifts are minimal.',
    pros: [
      'Adaptive: O(n) on already or nearly sorted inputs',
      'Stable and in-place with O(1) extra space',
      'Very low constant-factor overhead for small n',
    ],
    cons: [
      'O(n²) shifts/writes on reversed or random large arrays',
      'Slower than O(n log n) sorts for large inputs',
    ],
  },
  'binary-insertion': {
    bestTime: 'O(n log n)',
    averageTime: 'O(n²)',
    worstTime: 'O(n²)',
    spaceComplexity: 'O(1)',
    stable: true,
    inPlace: true,
    whenToUse:
      'Small-to-medium arrays where comparisons are expensive (e.g. heavy string or object comparators) compared to shifting elements.',
    pros: [
      'Reduces comparisons to O(n log n) via Binary Search',
      'Stable and in-place with O(1) extra memory',
      'Strict `<` comparison preserves stability on duplicates',
    ],
    cons: [
      'Element shifting still costs O(n²) writes overall',
      'Does not finish in O(n) comparisons on already-sorted input (still performs log i probes per element)',
    ],
  },
  merge: {
    bestTime: 'O(n log n)',
    averageTime: 'O(n log n)',
    worstTime: 'O(n log n)',
    spaceComplexity: 'O(n)',
    stable: true,
    inPlace: false,
    whenToUse:
      'Large datasets needing guaranteed O(n log n) worst-case runtime, stable ordering, or linked-list / external sorting.',
    pros: [
      'Guaranteed O(n log n) in best, average, and worst cases',
      'Stable sorting algorithm',
      'No worst-case quadratic inputs unlike naive Quick Sort',
    ],
    cons: [
      'Requires O(n) auxiliary buffer memory for arrays',
      'Slightly higher constant overhead than Quick Sort on in-RAM primitives',
    ],
  },
  quick: {
    bestTime: 'O(n log n)',
    averageTime: 'O(n log n)',
    worstTime: 'O(n²)',
    spaceComplexity: 'O(log n)',
    stable: false,
    inPlace: true,
    whenToUse:
      'General-purpose in-memory sorting of arrays where average-case speed and cache locality matter more than stability.',
    pros: [
      'Fast in practice with strong CPU cache locality',
      'In-place partitioning with O(log n) stack space on balanced splits',
      'Low inner-loop overhead',
    ],
    cons: [
      'O(n²) worst case with last-element pivot on sorted or reversed inputs',
      'Not stable without extra bookkeeping',
    ],
  },
  linear: {
    bestTime: 'O(1)',
    averageTime: 'O(n)',
    worstTime: 'O(n)',
    spaceComplexity: 'O(1)',
    stable: null,
    inPlace: true,
    whenToUse:
      'Unsorted collections, small arrays, or single-pass lookups where sorting upfront would cost more than one scan.',
    pros: [
      'Works on unsorted and arbitrary arrays without preprocessing',
      'O(1) space and trivial to implement',
      'Finds first occurrence in O(1) if near index 0',
    ],
    cons: [
      'O(n) worst-case scan on misses or tail hits',
      'Inefficient for repeated queries on static data',
    ],
  },
  'sorted-linear': {
    bestTime: 'O(1)',
    averageTime: 'O(n)',
    worstTime: 'O(n)',
    spaceComplexity: 'O(1)',
    stable: null,
    inPlace: true,
    whenToUse:
      'Sorted sequences where early termination (`arr[i] > target`) avoids scanning the rest of the array on misses, or sequential streams.',
    pros: [
      'Stops early as soon as arr[i] exceeds target',
      'O(1) space with simple sequential cache access',
      'Outperforms plain Linear Search on failed lookups near the front',
    ],
    cons: [
      'Requires sorted input — wrong on unsorted arrays',
      'Still O(n) worst case; Binary Search is far faster for large n',
    ],
  },
  binary: {
    bestTime: 'O(1)',
    averageTime: 'O(log n)',
    worstTime: 'O(log n)',
    spaceComplexity: 'O(1)',
    stable: null,
    inPlace: true,
    whenToUse:
      'Fast repeated lookups on sorted random-access arrays (millions of elements take ~20–30 comparisons).',
    pros: [
      'Exponentially faster O(log n) worst-case comparisons',
      'O(1) iterative space complexity',
      'Halves the remaining search space on every step',
    ],
    cons: [
      'Strict precondition: input must be sorted ascending (or rejected/sorted)',
      'Requires random-access indexing (arrays/vectors, not linked lists)',
    ],
  },
};

export function getAlgorithmTheory(id: AlgorithmId): AlgorithmTheory {
  return THEORY_DATA[id];
}
