/**
 * Core Domain Types for AlgoLens
 *
 * Designed so pure TypeScript algorithms in `src/algorithms/` work like
 * self-contained C++ modules: they take an input array (and optional target)
 * and return/yield an array of `AlgorithmStep` snapshots for the UI to replay.
 */

export type AppView = 'visualizer' | 'benchmark' | 'compare';

export type AlgorithmCategory = 'sorting' | 'searching';

export type SortingAlgorithmId =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'binary-insertion'
  | 'merge'
  | 'quick';

export type SearchingAlgorithmId = 'linear' | 'sorted-linear' | 'binary';

export type AlgorithmId = SortingAlgorithmId | SearchingAlgorithmId;

/**
 * Distinct visual & semantic states for each bar element.
 * Rendered with BOTH color and pattern/symbol indicators so color is never the sole cue.
 */
export type BarState =
  | 'default'
  | 'comparing'
  | 'swapping'
  | 'sorted'
  | 'found'
  | 'eliminated';

export type InputPreset =
  | 'random'
  | 'sorted'
  | 'reversed'
  | 'nearly-sorted'
  | 'custom';

/**
 * Optional index pointers rendered underneath bars (useful for Binary Search & Quick Sort).
 */
export interface StepPointers {
  low?: number;
  mid?: number;
  high?: number;
  pivot?: number;
  current?: number;
}

/**
 * A single immutable frame produced by an algorithm.
 * The playback UI simply moves an index cursor across `AlgorithmStep[]`.
 */
export interface AlgorithmStep {
  array: number[];
  states: BarState[];
  comparisons: number;
  swaps: number;
  writes: number;
  pass: number;
  /** 1-based line number in the corresponding C++ reference snippet. */
  line: number;
  description: string;
  pointers?: StepPointers;
  /** Search outcome when relevant: index >= 0 if found, -1 if absent, null while running. */
  foundIndex?: number | null;
}

export interface AlgorithmTheory {
  bestTime: string;
  averageTime: string;
  worstTime: string;
  spaceComplexity: string;
  /** Null for searching algorithms where sorting stability does not apply. */
  stable: boolean | null;
  inPlace: boolean;
  whenToUse: string;
  pros: string[];
  cons: string[];
}

export interface AlgorithmCatalogEntry {
  id: AlgorithmId;
  name: string;
  shortName: string;
  category: AlgorithmCategory;
  filePath: string;
  functionName: string;
  requiresSorted: boolean;
  /** Tracks incremental phase rollout cleanly without faking incomplete algorithms. */
  implemented: boolean;
}
