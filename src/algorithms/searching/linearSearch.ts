import type { AlgorithmStep, BarState } from '../../types/algorithm';
import { createBarStates } from '../helpers';

/**
 * Pure Linear Search — no React or DOM code.
 * Scans sequentially from index 0 to n - 1 on any (sorted or unsorted) array.
 */
export function* linearSearchGenerator(
  input: number[],
  target: number,
): Generator<AlgorithmStep, void, unknown> {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0;

  if (n === 0) {
    yield {
      array: [],
      states: [],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pass: 0,
      line: 7,
      foundIndex: -1,
      description: `Array is empty (n = 0). Target ${target} cannot be found (-1).`,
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
    line: 2,
    foundIndex: null,
    description: `Ready to run Linear Search for target = ${target}.`,
  };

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
      writes: 0,
      pass: i + 1,
      line: 3,
      pointers: { current: i },
      foundIndex: null,
      description: `Check index ${i}: arr[${i}] (${arr[i]}) == ${target}?`,
    };

    if (arr[i] === target) {
      const foundStates = createBarStates(n, 'eliminated');
      foundStates[i] = 'found';

      yield {
        array: [...arr],
        states: foundStates,
        comparisons,
        swaps: 0,
        writes: 0,
        pass: i + 1,
        line: 4,
        pointers: { current: i },
        foundIndex: i,
        description: `Found target ${target} at index ${i} after ${comparisons} comparison(s).`,
      };
      return;
    }
  }

  yield {
    array: [...arr],
    states: createBarStates(n, 'eliminated'),
    comparisons,
    swaps: 0,
    writes: 0,
    pass: n,
    line: 7,
    foundIndex: -1,
    description: `Target ${target} not found in array (${comparisons} comparisons).`,
  };
}

export function linearSearchSteps(
  input: number[],
  target: number,
): AlgorithmStep[] {
  return Array.from(linearSearchGenerator(input, target));
}

export function linearSearch(input: number[], target: number): number {
  for (let i = 0; i < input.length; i++) {
    if (input[i] === target) {
      return i;
    }
  }
  return -1;
}
