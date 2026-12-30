import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates, isSortedAscending } from '../helpers';
import type { SortedSearchOptions } from './sortedLinearSearch';

/**
 * Pure Binary Search — no React or DOM code.
 *
 * Requires an ascending sorted array:
 * - If `autoSort` is false (default), rejects unsorted input explicitly.
 * - If `autoSort` is true, sorts a copy first before halving the search interval.
 */
export function* binarySearchGenerator(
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
      line: 14,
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
          'Rejected: Binary Search requires a sorted array in ascending order.',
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
      pointers: { low: 0, high: n - 1 },
      foundIndex: null,
      description:
        'Input was unsorted — auto-sorted ascending before running Binary Search.',
    };
  }

  let low = 0;
  let high = n - 1;
  let pass = 0;

  const makeRangeStates = (
    l: number,
    h: number,
    midIdx?: number,
    midKind?: 'comparing' | 'found',
  ): BarState[] => {
    const states = createBarStates(n, 'default');
    for (let k = 0; k < n; k++) {
      if (k < l || k > h) {
        states[k] = 'eliminated';
      }
    }
    if (midIdx !== undefined && midKind) {
      states[midIdx] = midKind;
    }
    return states;
  };

  yield {
    array: [...arr],
    states: makeRangeStates(low, high),
    comparisons: 0,
    swaps: 0,
    writes,
    pass: 0,
    line: 3,
    pointers: { low, high },
    foundIndex: null,
    description: `Initialize Binary Search for target = ${target} with low = 0, high = ${high}.`,
  };

  while (low <= high) {
    pass += 1;
    const mid = low + Math.floor((high - low) / 2);
    comparisons += 1;

    yield {
      array: [...arr],
      states: makeRangeStates(low, high, mid, 'comparing'),
      comparisons,
      swaps: 0,
      writes,
      pass,
      line: 6,
      pointers: { low, mid, high },
      foundIndex: null,
      description: `Probe mid = ${mid} (arr[${mid}] = ${arr[mid]}) in range [${low}..${high}].`,
    };

    if (arr[mid] === target) {
      const foundStates = createBarStates(n, 'eliminated');
      foundStates[mid] = 'found';

      yield {
        array: [...arr],
        states: foundStates,
        comparisons,
        swaps: 0,
        writes,
        pass,
        line: 7,
        pointers: { low, mid, high },
        foundIndex: mid,
        description: `Found target ${target} at index ${mid} in ${pass} probe(s).`,
      };
      return;
    }

    comparisons += 1;
    if (arr[mid] < target) {
      low = mid + 1;
      yield {
        array: [...arr],
        states: makeRangeStates(low, high),
        comparisons,
        swaps: 0,
        writes,
        pass,
        line: 10,
        pointers: { low, mid, high },
        foundIndex: null,
        description: `arr[${mid}] (${arr[mid]}) < ${target}: eliminate left half, set low = ${low}.`,
      };
    } else {
      high = mid - 1;
      yield {
        array: [...arr],
        states: makeRangeStates(low, high),
        comparisons,
        swaps: 0,
        writes,
        pass,
        line: 12,
        pointers: { low, mid, high },
        foundIndex: null,
        description: `arr[${mid}] (${arr[mid]}) > ${target}: eliminate right half, set high = ${high}.`,
      };
    }
  }

  yield {
    array: [...arr],
    states: createBarStates(n, 'eliminated'),
    comparisons,
    swaps: 0,
    writes,
    pass,
    line: 15,
    pointers: { low, high },
    foundIndex: -1,
    description: `Search interval empty (low = ${low} > high = ${high}). Target ${target} not found (-1).`,
  };
}

export function binarySearchSteps(
  input: number[],
  target: number,
  options?: SortedSearchOptions,
): AlgorithmStep[] {
  return Array.from(binarySearchGenerator(input, target, options));
}

export function binarySearch(
  input: number[],
  target: number,
  options: SortedSearchOptions = {},
): number {
  let arr = input;
  if (!isSortedAscending(arr)) {
    if (!options.autoSort) {
      throw new RangeError(
        'Binary Search requires an array sorted in ascending order.',
      );
    }
    arr = [...input].sort((a, b) => a - b);
  }

  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return -1;
}
