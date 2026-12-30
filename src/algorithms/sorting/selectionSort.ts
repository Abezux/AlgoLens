import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates } from '../helpers';

/**
 * Pure Selection Sort — no React or DOM code.
 *
 * Counts:
 * - comparisons: each `arr[j] < arr[minIdx]` check
 * - swaps: each actual swap when `minIdx !== i`
 * - writes: 2 element writes per swap
 */
export function* selectionSortGenerator(
  input: number[],
): Generator<AlgorithmStep, void, unknown> {
  const arr = [...input];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let writes = 0;

  if (n === 0) {
    yield {
      array: [],
      states: [],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 2,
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
      line: 2,
      description: 'Single-element array is already sorted.',
    };
    return;
  }

  const makeStates = (
    sortedCount: number,
    minIdx?: number,
    scanIdx?: number,
    swapPair?: [number, number],
  ): BarState[] => {
    const states = createBarStates(n, 'default');
    for (let k = 0; k < sortedCount; k++) {
      states[k] = 'sorted';
    }
    if (minIdx !== undefined) {
      states[minIdx] = 'comparing';
    }
    if (scanIdx !== undefined) {
      states[scanIdx] = 'comparing';
    }
    if (swapPair) {
      states[swapPair[0]] = 'swapping';
      states[swapPair[1]] = 'swapping';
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
    line: 2,
    description: `Ready to run Selection Sort on ${n} elements.`,
  };

  for (let i = 0; i < n - 1; i++) {
    const passNumber = i + 1;
    let minIdx = i;

    yield {
      array: [...arr],
      states: makeStates(i, minIdx),
      comparisons,
      swaps,
      writes,
      pass: passNumber,
      line: 4,
      pointers: { low: i, current: minIdx },
      description: `Pass ${passNumber}: assume minimum is at index ${i} (${arr[i]}).`,
    };

    for (let j = i + 1; j < n; j++) {
      comparisons += 1;
      yield {
        array: [...arr],
        states: makeStates(i, minIdx, j),
        comparisons,
        swaps,
        writes,
        pass: passNumber,
        line: 6,
        pointers: { low: i, current: minIdx },
        description: `Compare arr[${j}] (${arr[j]}) < current min arr[${minIdx}] (${arr[minIdx]}).`,
      };

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        yield {
          array: [...arr],
          states: makeStates(i, minIdx),
          comparisons,
          swaps,
          writes,
          pass: passNumber,
          line: 7,
          pointers: { low: i, current: minIdx },
          description: `New minimum found at index ${minIdx} (${arr[minIdx]}).`,
        };
      }
    }

    if (minIdx !== i) {
      const tmp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = tmp;
      swaps += 1;
      writes += 2;

      yield {
        array: [...arr],
        states: makeStates(i, undefined, undefined, [i, minIdx]),
        comparisons,
        swaps,
        writes,
        pass: passNumber,
        line: 11,
        pointers: { low: i },
        description: `Swapped index ${i} and minimum index ${minIdx} (${arr[i]} <-> ${arr[minIdx]}).`,
      };
    }

    yield {
      array: [...arr],
      states: makeStates(i + 1),
      comparisons,
      swaps,
      writes,
      pass: passNumber,
      line: 3,
      description: `Pass ${passNumber} complete: index ${i} (${arr[i]}) is locked in sorted order.`,
    };
  }

  yield {
    array: [...arr],
    states: createBarStates(n, 'sorted'),
    comparisons,
    swaps,
    writes,
    pass: n - 1,
    line: 14,
    description: `Selection Sort complete (${comparisons} comparisons, ${swaps} swaps).`,
  };
}

export function selectionSortSteps(input: number[]): AlgorithmStep[] {
  return Array.from(selectionSortGenerator(input));
}

export function selectionSort(input: number[]): number[] {
  const arr = [...input];
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      const tmp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = tmp;
    }
  }
  return arr;
}
