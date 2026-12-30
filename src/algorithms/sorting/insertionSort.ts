import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates } from '../helpers';

/**
 * Pure Insertion Sort — no React or DOM code.
 *
 * Counts:
 * - comparisons: each `arr[j] > key` check
 * - swaps: 0 (Insertion Sort shifts elements rather than swapping pairs)
 * - writes: 1 write per element shift + 1 write when inserting `key`
 */
export function* insertionSortGenerator(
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
    description: `Ready to run Insertion Sort on ${n} elements (index 0 starts sorted).`,
  };

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;

    yield {
      array: [...arr],
      states: makeStates(i - 1, i, undefined, 'comparing'),
      comparisons,
      swaps,
      writes,
      pass: i,
      line: 4,
      pointers: { current: i },
      description: `Pass ${i}: pick key = arr[${i}] (${key}) to insert into sorted prefix [0..${i - 1}].`,
    };

    while (j >= 0) {
      comparisons += 1;
      yield {
        array: [...arr],
        states: makeStates(i - 1, j, j + 1, 'comparing'),
        comparisons,
        swaps,
        writes,
        pass: i,
        line: 6,
        pointers: { current: j },
        description: `Compare arr[${j}] (${arr[j]}) > key (${key}).`,
      };

      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        writes += 1;

        yield {
          array: [...arr],
          states: makeStates(i - 1, j, j + 1, 'swapping'),
          comparisons,
          swaps,
          writes,
          pass: i,
          line: 7,
          pointers: { current: j },
          description: `Shift arr[${j}] (${arr[j]}) right to index ${j + 1}.`,
        };
        j -= 1;
      } else {
        break;
      }
    }

    arr[j + 1] = key;
    writes += 1;

    yield {
      array: [...arr],
      states: makeStates(i, j + 1, undefined, 'swapping'),
      comparisons,
      swaps,
      writes,
      pass: i,
      line: 10,
      description: `Insert key (${key}) at index ${j + 1}; prefix [0..${i}] is now sorted.`,
    };
  }

  yield {
    array: [...arr],
    states: createBarStates(n, 'sorted'),
    comparisons,
    swaps,
    writes,
    pass: n - 1,
    line: 12,
    description: `Insertion Sort complete (${comparisons} comparisons, ${writes} writes).`,
  };
}

export function insertionSortSteps(input: number[]): AlgorithmStep[] {
  return Array.from(insertionSortGenerator(input));
}

export function insertionSort(input: number[]): number[] {
  const arr = [...input];
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j -= 1;
    }
    arr[j + 1] = key;
  }
  return arr;
}
