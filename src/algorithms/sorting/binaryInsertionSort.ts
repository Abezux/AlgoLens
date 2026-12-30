import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates } from '../helpers';

/**
 * Pure Binary Insertion Sort — no React or DOM code.
 *
 * Uses Binary Search on the already-sorted prefix `[0..i-1]` to cut
 * comparisons to O(n log n), while shifting still takes O(n^2) writes.
 */
export function* binaryInsertionSortGenerator(
  input: number[],
): Generator<AlgorithmStep, void, unknown> {
  const arr = [...input];
  const n = arr.length;

  let comparisons = 0;
  const swaps = 0;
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
    sortedLimit: number,
    activeA?: number,
    activeB?: number,
    kind?: 'comparing' | 'swapping',
  ): BarState[] => {
    const states = createBarStates(n, 'default');
    for (let k = 0; k <= sortedLimit && k < n; k++) {
      states[k] = 'sorted';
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
    states: makeStates(0),
    comparisons: 0,
    swaps: 0,
    writes: 0,
    pass: 0,
    line: 2,
    description: `Ready to run Binary Insertion Sort on ${n} elements.`,
  };

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let low = 0;
    let high = i - 1;

    yield {
      array: [...arr],
      states: makeStates(i - 1, i, undefined, 'comparing'),
      comparisons,
      swaps,
      writes,
      pass: i,
      line: 5,
      pointers: { low, high, current: i },
      description: `Pass ${i}: binary search insertion slot for key = ${key} in [0..${i - 1}].`,
    };

    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      comparisons += 1;

      yield {
        array: [...arr],
        states: makeStates(i - 1, mid, i, 'comparing'),
        comparisons,
        swaps,
        writes,
        pass: i,
        line: 8,
        pointers: { low, mid, high, current: i },
        description: `Compare key (${key}) with arr[${mid}] (${arr[mid]}).`,
      };

      if (key < arr[mid]) {
        high = mid - 1;
      } else {
        // Using `<` above keeps Binary Insertion Sort stable on equal keys
        low = mid + 1;
      }
    }

    // Shift elements in [low..i-1] one step right to open index `low`
    for (let j = i - 1; j >= low; j--) {
      arr[j + 1] = arr[j];
      writes += 1;

      yield {
        array: [...arr],
        states: makeStates(i - 1, j, j + 1, 'swapping'),
        comparisons,
        swaps,
        writes,
        pass: i,
        line: 12,
        pointers: { low },
        description: `Shift arr[${j}] (${arr[j]}) to index ${j + 1}.`,
      };
    }

    arr[low] = key;
    writes += 1;

    yield {
      array: [...arr],
      states: makeStates(i, low, undefined, 'swapping'),
      comparisons,
      swaps,
      writes,
      pass: i,
      line: 14,
      pointers: { low },
      description: `Inserted key (${key}) at index ${low}; prefix [0..${i}] is sorted.`,
    };
  }

  yield {
    array: [...arr],
    states: createBarStates(n, 'sorted'),
    comparisons,
    swaps,
    writes,
    pass: n - 1,
    line: 16,
    description: `Binary Insertion Sort complete (${comparisons} comparisons, ${writes} writes).`,
  };
}

export function binaryInsertionSortSteps(input: number[]): AlgorithmStep[] {
  return Array.from(binaryInsertionSortGenerator(input));
}

export function binaryInsertionSort(input: number[]): number[] {
  const arr = [...input];
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let low = 0;
    let high = i - 1;
    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      if (key < arr[mid]) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    }
    for (let j = i - 1; j >= low; j--) {
      arr[j + 1] = arr[j];
    }
    arr[low] = key;
  }
  return arr;
}
