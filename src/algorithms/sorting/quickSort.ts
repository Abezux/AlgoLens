import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates } from '../helpers';

/**
 * Pure Quick Sort (Lomuto partition) — no React or DOM code.
 *
 * Counts:
 * - comparisons: each `arr[j] <= pivot` check
 * - swaps: each swap executed (`i !== j` or final pivot placement)
 * - writes: 2 array element writes per swap
 */
export function* quickSortGenerator(
  input: number[],
): Generator<AlgorithmStep, void, unknown> {
  const arr = [...input];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let writes = 0;
  let partitionCount = 0;
  const settledIndices = new Set<number>();

  if (n === 0) {
    yield {
      array: [],
      states: [],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 14,
      description: 'Array is empty (n = 0). Nothing to sort.',
    };
    return;
  }

  if (n === 1) {
    yield {
      array: [...arr],
      states: ['sorted'],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 14,
      description: 'Single-element array is already sorted.',
    };
    return;
  }

  const makeStates = (
    low: number,
    high: number,
    activeA?: number,
    activeB?: number,
    kind?: 'comparing' | 'swapping',
  ): BarState[] => {
    const states = createBarStates(n, 'default');
    for (let idx = 0; idx < n; idx++) {
      if (settledIndices.has(idx)) {
        states[idx] = 'sorted';
      } else if (idx < low || idx > high) {
        states[idx] = 'eliminated';
      }
    }
    if (kind && activeA !== undefined) {
      states[activeA] = kind;
    }
    if (kind && activeB !== undefined) {
      states[activeB] = kind;
    }
    return states;
  };

  yield {
    array: [...arr],
    states: createBarStates(n),
    comparisons: 0,
    swaps: 0,
    writes: 0,
    pass: 0,
    line: 13,
    description: `Ready to run Quick Sort on ${n} elements.`,
  };

  function* sortRange(
    low: number,
    high: number,
  ): Generator<AlgorithmStep, void, unknown> {
    if (low === high) {
      settledIndices.add(low);
      return;
    }
    if (low > high) return;

    partitionCount += 1;
    const passNumber = partitionCount;
    const pivot = arr[high];
    let i = low - 1;

    yield {
      array: [...arr],
      states: makeStates(low, high, high, undefined, 'comparing'),
      comparisons,
      swaps,
      writes,
      pass: passNumber,
      line: 2,
      pointers: { low, high, pivot: high },
      description: `Partition [${low}..${high}] around pivot arr[${high}] = ${pivot}.`,
    };

    for (let j = low; j < high; j++) {
      comparisons += 1;
      yield {
        array: [...arr],
        states: makeStates(low, high, j, high, 'comparing'),
        comparisons,
        swaps,
        writes,
        pass: passNumber,
        line: 5,
        pointers: { low, high, pivot: high, current: j },
        description: `Compare arr[${j}] (${arr[j]}) <= pivot (${pivot}).`,
      };

      if (arr[j] <= pivot) {
        i += 1;
        if (i !== j) {
          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;
          swaps += 1;
          writes += 2;

          yield {
            array: [...arr],
            states: makeStates(low, high, i, j, 'swapping'),
            comparisons,
            swaps,
            writes,
            pass: passNumber,
            line: 7,
            pointers: { low, high, pivot: high, current: j },
            description: `Swapped arr[${i}] and arr[${j}] (${arr[i]} <-> ${arr[j]}).`,
          };
        }
      }
    }

    const pivotFinal = i + 1;
    if (pivotFinal !== high) {
      const tmp = arr[pivotFinal];
      arr[pivotFinal] = arr[high];
      arr[high] = tmp;
      swaps += 1;
      writes += 2;

      yield {
        array: [...arr],
        states: makeStates(low, high, pivotFinal, high, 'swapping'),
        comparisons,
        swaps,
        writes,
        pass: passNumber,
        line: 10,
        pointers: { low, high, pivot: pivotFinal },
        description: `Placed pivot ${pivot} at final index ${pivotFinal}.`,
      };
    }

    settledIndices.add(pivotFinal);
    yield {
      array: [...arr],
      states: makeStates(low, high),
      comparisons,
      swaps,
      writes,
      pass: passNumber,
      line: 11,
      pointers: { pivot: pivotFinal },
      description: `Pivot ${pivot} is settled at index ${pivotFinal}.`,
    };

    yield* sortRange(low, pivotFinal - 1);
    yield* sortRange(pivotFinal + 1, high);
  }

  yield* sortRange(0, n - 1);

  yield {
    array: [...arr],
    states: createBarStates(n, 'sorted'),
    comparisons,
    swaps,
    writes,
    pass: partitionCount,
    line: 19,
    description: `Quick Sort complete (${comparisons} comparisons, ${swaps} swaps).`,
  };
}

export function quickSortSteps(input: number[]): AlgorithmStep[] {
  return Array.from(quickSortGenerator(input));
}

/**
 * Uninstrumented Quick Sort using tail-recursion elimination on the larger partition
 * so worst-case sorted/reversed benchmark inputs stay O(log n) in JS stack depth.
 */
export function quickSort(input: number[]): number[] {
  const arr = [...input];
  if (arr.length <= 1) return arr;

  const sort = (lowInit: number, highInit: number) => {
    let low = lowInit;
    let high = highInit;
    while (low < high) {
      const pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        if (arr[j] <= pivot) {
          i += 1;
          if (i !== j) {
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
          }
        }
      }
      const pi = i + 1;
      if (pi !== high) {
        const tmp = arr[pi];
        arr[pi] = arr[high];
        arr[high] = tmp;
      }

      // Recurse into smaller half, loop on larger half
      if (pi - low < high - pi) {
        sort(low, pi - 1);
        low = pi + 1;
      } else {
        sort(pi + 1, high);
        high = pi - 1;
      }
    }
  };

  sort(0, arr.length - 1);
  return arr;
}
