import { binarySearch } from '../algorithms/searching/binarySearch';
import { linearSearch } from '../algorithms/searching/linearSearch';
import { sortedLinearSearch } from '../algorithms/searching/sortedLinearSearch';
import { binaryInsertionSort } from '../algorithms/sorting/binaryInsertionSort';
import { bubbleSort } from '../algorithms/sorting/bubbleSort';
import { insertionSort } from '../algorithms/sorting/insertionSort';
import { mergeSort } from '../algorithms/sorting/mergeSort';
import { quickSort } from '../algorithms/sorting/quickSort';
import { selectionSort } from '../algorithms/sorting/selectionSort';
import type {
  AlgorithmCategory,
  AlgorithmId,
  InputPreset,
  SearchingAlgorithmId,
  SortingAlgorithmId,
} from '../types/algorithm';
import { computeMedian } from '../utils/benchmarkMath';

export interface BenchmarkRequest {
  category: AlgorithmCategory;
  algorithms: AlgorithmId[];
  sizes: number[];
  trials: number;
  preset: Exclude<InputPreset, 'custom'>;
}

export interface BenchmarkCellResult {
  algorithmId: AlgorithmId;
  size: number;
  medianMs: number;
  minMs: number;
  maxMs: number;
  trials: number;
  batchIterations: number;
}

export type BenchmarkWorkerMessage =
  | {
      type: 'progress';
      completed: number;
      total: number;
      currentAlgorithm: AlgorithmId;
      currentSize: number;
    }
  | {
      type: 'done';
      results: BenchmarkCellResult[];
    }
  | {
      type: 'error';
      message: string;
    };

const SORT_RUNNERS: Record<SortingAlgorithmId, (input: number[]) => number[]> =
  {
    bubble: bubbleSort,
    selection: selectionSort,
    insertion: insertionSort,
    'binary-insertion': binaryInsertionSort,
    merge: mergeSort,
    quick: quickSort,
  };

const SEARCH_RUNNERS: Record<
  SearchingAlgorithmId,
  (input: number[], target: number) => number
> = {
  linear: linearSearch,
  'sorted-linear': sortedLinearSearch,
  binary: binarySearch,
};

/**
 * Generates deterministic-sized arrays up to large `n` (beyond visualizer cap of 60).
 */
function buildBenchmarkArray(
  preset: Exclude<InputPreset, 'custom'>,
  size: number,
): number[] {
  if (preset === 'random') {
    return Array.from({ length: size }, () =>
      Math.floor(Math.random() * size * 4),
    );
  }
  const ascending = Array.from({ length: size }, (_, i) => i * 2);
  if (preset === 'sorted') return ascending;
  if (preset === 'reversed') return [...ascending].reverse();

  // Nearly sorted: ~5% adjacent swaps
  const nearly = [...ascending];
  const swaps = Math.max(1, Math.floor(size * 0.05));
  for (let s = 0; s < swaps && size >= 2; s++) {
    const idx = Math.floor(Math.random() * (size - 1));
    const tmp = nearly[idx];
    nearly[idx] = nearly[idx + 1];
    nearly[idx + 1] = tmp;
  }
  return nearly;
}

/**
 * Prevents dead-code elimination by consuming a deterministic checksum from results.
 */
let sink = 0;

function measureSortingCell(
  algorithmId: SortingAlgorithmId,
  baseInput: number[],
  trials: number,
): { samples: number[]; batchIterations: number } {
  const runner = SORT_RUNNERS[algorithmId];

  // Probe 1 run to decide if batching is needed for sub-millisecond timer resolution
  const tProbe0 = performance.now();
  const probeOut = runner(baseInput);
  const probeMs = performance.now() - tProbe0;
  sink ^= probeOut[0] ?? 0;

  let batchIterations = 1;
  if (probeMs < 0.5) {
    batchIterations = baseInput.length <= 400 ? 15 : 5;
  }

  const samples: number[] = [];
  for (let t = 0; t < trials; t++) {
    // Pre-allocate input copies before starting the clock so allocation noise stays minimal
    const copies = Array.from({ length: batchIterations }, () => [...baseInput]);
    const t0 = performance.now();
    for (let b = 0; b < batchIterations; b++) {
      const sorted = runner(copies[b]);
      sink ^= sorted[0] ?? 0;
    }
    const elapsed = (performance.now() - t0) / batchIterations;
    samples.push(elapsed);
  }

  return { samples, batchIterations };
}

function measureSearchingCell(
  algorithmId: SearchingAlgorithmId,
  sortedArray: number[],
  trials: number,
): { samples: number[]; batchIterations: number } {
  const runner = SEARCH_RUNNERS[algorithmId];
  const n = sortedArray.length;

  // Mix hits and odd-value misses distributed evenly across [0..2n]
  // (sortedArray holds even integers 0, 2, 4, ..., so odd values are guaranteed misses)
  const queryBatchSize = n <= 10_000 ? 400 : 150;
  const targets = Array.from({ length: queryBatchSize }, (_, i) => {
    const idx = Math.min(
      n - 1,
      Math.floor(((i + 0.5) / queryBatchSize) * n),
    );
    return i % 3 === 0 ? idx * 2 + 1 : sortedArray[idx];
  });

  const samples: number[] = [];
  for (let t = 0; t < trials; t++) {
    const t0 = performance.now();
    for (let q = 0; q < queryBatchSize; q++) {
      sink ^= runner(sortedArray, targets[q]);
    }
    const elapsedPerLookup = (performance.now() - t0) / queryBatchSize;
    samples.push(elapsedPerLookup);
  }

  return { samples, batchIterations: queryBatchSize };
}

self.onmessage = (event: MessageEvent<BenchmarkRequest>) => {
  const { category, algorithms, sizes, trials, preset } = event.data;
  const results: BenchmarkCellResult[] = [];
  const total = algorithms.length * sizes.length;
  let completed = 0;

  try {
    for (const size of sizes) {
      const baseArray =
        category === 'searching'
          ? buildBenchmarkArray('sorted', size)
          : buildBenchmarkArray(preset, size);

      for (const algorithmId of algorithms) {
        const measured =
          category === 'sorting'
            ? measureSortingCell(
                algorithmId as SortingAlgorithmId,
                baseArray,
                trials,
              )
            : measureSearchingCell(
                algorithmId as SearchingAlgorithmId,
                baseArray,
                trials,
              );

        const medianMs = computeMedian(measured.samples);
        const minMs = Math.min(...measured.samples);
        const maxMs = Math.max(...measured.samples);

        results.push({
          algorithmId,
          size,
          medianMs,
          minMs,
          maxMs,
          trials,
          batchIterations: measured.batchIterations,
        });

        completed += 1;
        self.postMessage({
          type: 'progress',
          completed,
          total,
          currentAlgorithm: algorithmId,
          currentSize: size,
        } satisfies BenchmarkWorkerMessage);
      }
    }

    // Read sink so JS engine cannot optimize away benchmark loops
    if (sink === Number.MIN_SAFE_INTEGER) {
      console.debug(sink);
    }

    self.postMessage({
      type: 'done',
      results,
    } satisfies BenchmarkWorkerMessage);
  } catch (err) {
    self.postMessage({
      type: 'error',
      message: err instanceof Error ? err.message : 'Benchmark worker failed.',
    } satisfies BenchmarkWorkerMessage);
  }
};
