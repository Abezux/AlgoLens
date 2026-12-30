import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates } from '../helpers';

/**
 * Pure Merge Sort (top-down recursive) — no React or DOM code.
 *
 * Counts:
 * - comparisons: each `leftPart[i] <= rightPart[j]` comparison during merge
 * - swaps: 0 (Merge Sort writes from auxiliary slices rather than swapping in place)
 * - writes: each element written back into `arr[k]`
 */
export function* mergeSortGenerator(
  input: number[],
): Generator<AlgorithmStep, void, unknown> {
  const arr = [...input];
  const n = arr.length;

  let comparisons = 0;
  const swaps = 0;
  let writes = 0;
  let mergePass = 0;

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

  yield {
    array: [...arr],
    states: createBarStates(n),
    comparisons: 0,
    swaps: 0,
    writes: 0,
    pass: 0,
    line: 13,
    description: `Ready to run Merge Sort on ${n} elements.`,
  };

  function* merge(
    left: number,
    mid: number,
    right: number,
  ): Generator<AlgorithmStep, void, unknown> {
    mergePass += 1;
    const isFinalMerge = left === 0 && right === n - 1;
    const leftSlice = arr.slice(left, mid + 1);
    const rightSlice = arr.slice(mid + 1, right + 1);

    let i = 0;
    let j = 0;
    let k = left;

    const buildMergeStates = (
      writeIdx?: number,
      compareIndices?: [number, number],
      settledUpTo?: number,
    ): BarState[] => {
      const states = createBarStates(n, 'default');
      for (let idx = 0; idx < n; idx++) {
        if (idx < left || idx > right) {
          states[idx] = 'eliminated';
        }
      }
      if (isFinalMerge && settledUpTo !== undefined) {
        for (let s = 0; s <= settledUpTo; s++) {
          states[s] = 'sorted';
        }
      }
      if (compareIndices) {
        states[compareIndices[0]] = 'comparing';
        states[compareIndices[1]] = 'comparing';
      }
      if (writeIdx !== undefined) {
        states[writeIdx] = 'swapping';
      }
      return states;
    };

    yield {
      array: [...arr],
      states: buildMergeStates(),
      comparisons,
      swaps,
      writes,
      pass: mergePass,
      line: 2,
      pointers: { low: left, mid, high: right },
      description: `Merge [${left}..${mid}] and [${mid + 1}..${right}].`,
    };

    while (i < leftSlice.length && j < rightSlice.length) {
      comparisons += 1;
      const leftPos = left + i;
      const rightPos = mid + 1 + j;

      yield {
        array: [...arr],
        states: buildMergeStates(undefined, [leftPos, rightPos], isFinalMerge ? k - 1 : undefined),
        comparisons,
        swaps,
        writes,
        pass: mergePass,
        line: 5,
        pointers: { low: left, mid, high: right },
        description: `Compare L[${i}] (${leftSlice[i]}) <= R[${j}] (${rightSlice[j]}).`,
      };

      if (leftSlice[i] <= rightSlice[j]) {
        arr[k] = leftSlice[i];
        i += 1;
      } else {
        arr[k] = rightSlice[j];
        j += 1;
      }
      writes += 1;

      yield {
        array: [...arr],
        states: buildMergeStates(k, undefined, isFinalMerge ? k : undefined),
        comparisons,
        swaps,
        writes,
        pass: mergePass,
        line: 6,
        pointers: { low: left, mid, high: right },
        description: `Write ${arr[k]} at index ${k}.`,
      };
      k += 1;
    }

    while (i < leftSlice.length) {
      arr[k] = leftSlice[i];
      i += 1;
      writes += 1;
      yield {
        array: [...arr],
        states: buildMergeStates(k, undefined, isFinalMerge ? k : undefined),
        comparisons,
        swaps,
        writes,
        pass: mergePass,
        line: 9,
        pointers: { low: left, mid, high: right },
        description: `Copy remaining left value ${arr[k]} to index ${k}.`,
      };
      k += 1;
    }

    while (j < rightSlice.length) {
      arr[k] = rightSlice[j];
      j += 1;
      writes += 1;
      yield {
        array: [...arr],
        states: buildMergeStates(k, undefined, isFinalMerge ? k : undefined),
        comparisons,
        swaps,
        writes,
        pass: mergePass,
        line: 10,
        pointers: { low: left, mid, high: right },
        description: `Copy remaining right value ${arr[k]} to index ${k}.`,
      };
      k += 1;
    }
  }

  function* sortRange(
    left: number,
    right: number,
  ): Generator<AlgorithmStep, void, unknown> {
    if (left >= right) return;
    const mid = left + Math.floor((right - left) / 2);

    yield* sortRange(left, mid);
    yield* sortRange(mid + 1, right);
    yield* merge(left, mid, right);
  }

  yield* sortRange(0, n - 1);

  yield {
    array: [...arr],
    states: createBarStates(n, 'sorted'),
    comparisons,
    swaps,
    writes,
    pass: mergePass,
    line: 19,
    description: `Merge Sort complete (${comparisons} comparisons, ${writes} writes).`,
  };
}

export function mergeSortSteps(input: number[]): AlgorithmStep[] {
  return Array.from(mergeSortGenerator(input));
}

/**
 * Uninstrumented Merge Sort using a single reusable scratch buffer for speed.
 */
export function mergeSort(input: number[]): number[] {
  const arr = [...input];
  const n = arr.length;
  if (n <= 1) return arr;

  const temp = new Array<number>(n);

  const sort = (left: number, right: number) => {
    if (left >= right) return;
    const mid = left + Math.floor((right - left) / 2);
    sort(left, mid);
    sort(mid + 1, right);

    let i = left;
    let j = mid + 1;
    let k = left;
    while (i <= mid && j <= right) {
      if (arr[i] <= arr[j]) {
        temp[k++] = arr[i++];
      } else {
        temp[k++] = arr[j++];
      }
    }
    while (i <= mid) temp[k++] = arr[i++];
    while (j <= right) temp[k++] = arr[j++];
    for (let idx = left; idx <= right; idx++) {
      arr[idx] = temp[idx];
    }
  };

  sort(0, n - 1);
  return arr;
}
