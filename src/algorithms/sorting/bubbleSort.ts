import type { AlgorithmStep, BarState } from '../../types/algorithm';

/**
 * Pure Bubble Sort (with Early Exit) — no React or DOM code.
 *
 * Counts:
 * - comparisons: each `arr[j] > arr[j + 1]` check
 * - swaps: each adjacent swap executed
 * - writes: 2 array element writes per swap (`arr[j]` and `arr[j + 1]`)
 */
export function* bubbleSortGenerator(
  input: number[],
): Generator<AlgorithmStep, void, unknown> {
  const arr = [...input];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let writes = 0;

  // Handle empty array safely
  if (n === 0) {
    yield {
      array: [],
      states: [],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 3,
      description: 'Array is empty (n = 0). Nothing to sort.',
    };
    return;
  }

  // Handle single-element array cleanly
  if (n === 1) {
    yield {
      array: [...arr],
      states: ['sorted'],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 3,
      description: 'Single-element array is already sorted.',
    };
    return;
  }

  const makeStates = (
    sortedFromIndex: number,
    activeA?: number,
    activeB?: number,
    activeKind?: 'comparing' | 'swapping',
  ): BarState[] => {
    const states: BarState[] = new Array<BarState>(n).fill('default');
    for (let k = sortedFromIndex; k < n; k++) {
      states[k] = 'sorted';
    }
    if (activeKind && activeA !== undefined && activeB !== undefined) {
      states[activeA] = activeKind;
      states[activeB] = activeKind;
    }
    return states;
  };

  // Initial snapshot before any comparisons
  yield {
    array: [...arr],
    states: makeStates(n),
    comparisons: 0,
    swaps: 0,
    writes: 0,
    pass: 0,
    line: 2,
    description: `Ready to run Bubble Sort on ${n} elements.`,
  };

  for (let i = 0; i < n - 1; i++) {
    const passNumber = i + 1;
    const sortedBoundary = n - i;
    let swapped = false;

    yield {
      array: [...arr],
      states: makeStates(sortedBoundary),
      comparisons,
      swaps,
      writes,
      pass: passNumber,
      line: 5,
      description: `Pass ${passNumber}: reset swapped = false.`,
    };

    for (let j = 0; j < n - 1 - i; j++) {
      // Step 1: Compare adjacent pair arr[j] and arr[j + 1]
      comparisons += 1;
      yield {
        array: [...arr],
        states: makeStates(sortedBoundary, j, j + 1, 'comparing'),
        comparisons,
        swaps,
        writes,
        pass: passNumber,
        line: 7,
        description: `Pass ${passNumber}: compare arr[${j}] (${arr[j]}) > arr[${j + 1}] (${arr[j + 1]}).`,
      };

      // Step 2: Swap if out of order (strict '>' keeps Bubble Sort stable)
      if (arr[j] > arr[j + 1]) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swaps += 1;
        writes += 2;
        swapped = true;

        yield {
          array: [...arr],
          states: makeStates(sortedBoundary, j, j + 1, 'swapping'),
          comparisons,
          swaps,
          writes,
          pass: passNumber,
          line: 8,
          description: `Swapped indices ${j} and ${j + 1} (${arr[j]} <-> ${arr[j + 1]}).`,
        };
      }
    }

    // Early exit: if no swap occurred during this entire pass, array is sorted
    if (!swapped) {
      yield {
        array: [...arr],
        states: new Array<BarState>(n).fill('sorted'),
        comparisons,
        swaps,
        writes,
        pass: passNumber,
        line: 13,
        description: `Early exit after pass ${passNumber}: no swaps occurred, so array is fully sorted.`,
      };
      return;
    }

    // On the final pass (i === n - 2), index 0 is also guaranteed sorted
    const nextSortedBoundary = i === n - 2 ? 0 : n - 1 - i;
    yield {
      array: [...arr],
      states: makeStates(nextSortedBoundary),
      comparisons,
      swaps,
      writes,
      pass: passNumber,
      line: 4,
      description: `End of pass ${passNumber}: element at index ${n - 1 - i} (${arr[n - 1 - i]}) is in final sorted position.`,
    };
  }

  yield {
    array: [...arr],
    states: new Array<BarState>(n).fill('sorted'),
    comparisons,
    swaps,
    writes,
    pass: n - 1,
    line: 16,
    description: `Bubble Sort complete (${comparisons} comparisons, ${swaps} swaps).`,
  };
}

/**
 * Collects all yielded step events into a replayable array for Forward/Back playback.
 */
export function bubbleSortSteps(input: number[]): AlgorithmStep[] {
  return Array.from(bubbleSortGenerator(input));
}

/**
 * Direct uninstrumented Bubble Sort (Early Exit) for benchmarking and unit tests.
 * Returns a new sorted array without mutating `input`.
 */
export function bubbleSort(input: number[]): number[] {
  const arr = [...input];
  const n = arr.length;
  if (n <= 1) return arr;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swapped = true;
      }
    }
    if (!swapped) break;
  }

  return arr;
}
