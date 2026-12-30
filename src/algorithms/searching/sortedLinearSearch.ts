import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates, isSortedAscending } from '../helpers';

export interface SortedSearchOptions {
  /** If true, sorts a copy ascending when input is unsorted; otherwise rejects unsorted input. */
  autoSort?: boolean;
}

/**
 * Pure Sorted Linear Search — no React or DOM code.
 * Requires a non-decreasing array so it can exit early as soon as `arr[i] > target`.
 */
export function* sortedLinearSearchGenerator(
  input: number[],
  target: number,
  options: SortedSearchOptions = {},
): Generator<AlgorithmStep, void, unknown> {
  const autoSort = options.autoSort ?? false;
  let arr = [...input];
  const n = arr.length;
  let comparisons = 0;
  let writes = 0;

  if (n === 0) {
    yield {
      array: [],
      states: [],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 10,
      foundIndex: -1,
      description: `Array is empty (n = 0). Target ${target} cannot be found (-1).`,
    };
    return;
  }

  if (!isSortedAscending(arr)) {
    if (!autoSort) {
      yield {
        array: [...arr],
        states: createBarStates(n, 'eliminated'),
        comparisons: 0,
        swaps: 0,
        writes: 0,
        pass: 0,
        line: 1,
        foundIndex: null,
        description:
          'Rejected: Sorted Linear Search requires an array sorted in ascending order.',
      };
      return;
    }

    arr = [...arr].sort((a, b) => a - b);
    writes = n;
    yield {
      array: [...arr],
      states: createBarStates(n, 'sorted'),
      comparisons: 0,
      swaps: 0,
      writes,
      pass: 0,
      line: 2,
      foundIndex: null,
      description:
        'Input was unsorted — auto-sorted ascending before running Sorted Linear Search.',
    };
  } else {
    yield {
      array: [...arr],
      states: createBarStates(n),
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 2,
      foundIndex: null,
      description: `Ready to run Sorted Linear Search for target = ${target}.`,
    };
  }

  for (let i = 0; i < n; i++) {
    comparisons += 1;
    const states: BarState[] = createBarStates(n, 'default');
    for (let k = 0; k < i; k++) {
      states[k] = 'eliminated';
    }
    states[i] = 'comparing';

    yield {
      array: [...arr],
      states,
      comparisons,
      swaps: 0,
      writes,
      pass: i + 1,
      line: 3,
      pointers: { current: i },
      foundIndex: null,
      description: `Check arr[${i}] (${arr[i]}) == ${target}.`,
    };

    if (arr[i] === target) {
      const foundStates = createBarStates(n, 'eliminated');
      foundStates[i] = 'found';

      yield {
        array: [...arr],
        states: foundStates,
        comparisons,
        swaps: 0,
        writes,
        pass: i + 1,
        line: 4,
        pointers: { current: i },
        foundIndex: i,
        description: `Found target ${target} at index ${i}.`,
      };
      return;
    }

    comparisons += 1;
    if (arr[i] > target) {
      yield {
        array: [...arr],
        states: createBarStates(n, 'eliminated'),
        comparisons,
        swaps: 0,
        writes,
        pass: i + 1,
        line: 7,
        pointers: { current: i },
        foundIndex: -1,
        description: `Early stop: arr[${i}] (${arr[i]}) > ${target}, so remaining elements cannot match.`,
      };
      return;
    }
  }

  yield {
    array: [...arr],
    states: createBarStates(n, 'eliminated'),
    comparisons,
    swaps: 0,
    writes,
    pass: n,
    line: 10,
    foundIndex: -1,
    description: `Target ${target} not found (${comparisons} comparisons).`,
  };
}

export function sortedLinearSearchSteps(
  input: number[],
  target: number,
  options?: SortedSearchOptions,
): AlgorithmStep[] {
  return Array.from(sortedLinearSearchGenerator(input, target, options));
}

export function sortedLinearSearch(
  input: number[],
  target: number,
  options: SortedSearchOptions = {},
): number {
  let arr = input;
  if (!isSortedAscending(arr)) {
    if (!options.autoSort) {
      throw new RangeError(
        'Sorted Linear Search requires an array sorted in ascending order.',
      );
    }
    arr = [...input].sort((a, b) => a - b);
  }

  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
    if (arr[i] > target) return -1;
  }
  return -1;
}
