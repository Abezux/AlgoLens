import { describe, expect, it } from 'vitest';
import {
  binaryInsertionSort,
  binaryInsertionSortSteps,
} from '../src/algorithms/sorting/binaryInsertionSort';
import {
  bubbleSort,
  bubbleSortSteps,
} from '../src/algorithms/sorting/bubbleSort';
import {
  insertionSort,
  insertionSortSteps,
} from '../src/algorithms/sorting/insertionSort';
import { mergeSort, mergeSortSteps } from '../src/algorithms/sorting/mergeSort';
import { quickSort, quickSortSteps } from '../src/algorithms/sorting/quickSort';
import {
  selectionSort,
  selectionSortSteps,
} from '../src/algorithms/sorting/selectionSort';
import { getCppCodeLines } from '../src/data/cppCodeData';
import type { AlgorithmStep, SortingAlgorithmId } from '../src/types/algorithm';

interface SortingSuiteEntry {
  id: SortingAlgorithmId;
  name: string;
  rawSort: (input: number[]) => number[];
  stepSort: (input: number[]) => AlgorithmStep[];
}

const SORTING_ALGORITHMS: SortingSuiteEntry[] = [
  {
    id: 'bubble',
    name: 'Bubble Sort (Early Exit)',
    rawSort: bubbleSort,
    stepSort: bubbleSortSteps,
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    rawSort: selectionSort,
    stepSort: selectionSortSteps,
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    rawSort: insertionSort,
    stepSort: insertionSortSteps,
  },
  {
    id: 'binary-insertion',
    name: 'Binary Insertion Sort',
    rawSort: binaryInsertionSort,
    stepSort: binaryInsertionSortSteps,
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    rawSort: mergeSort,
    stepSort: mergeSortSteps,
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    rawSort: quickSort,
    stepSort: quickSortSteps,
  },
];

const TEST_CASES: { label: string; input: number[] }[] = [
  { label: 'empty array', input: [] },
  { label: 'single element', input: [42] },
  { label: 'already sorted', input: [1, 2, 3, 4, 5, 6] },
  { label: 'reverse sorted', input: [9, 7, 5, 3, 1] },
  { label: 'duplicates', input: [4, 1, 4, 2, 1, 4, 2] },
  { label: 'negatives and zero', input: [-10, 0, 5, -3, -10, 8, 2] },
  { label: 'all equal values', input: [7, 7, 7, 7] },
  { label: 'random 17 items', input: [31, 14, 88, 2, 55, 19, 73, 8, 61, 44, 12, 95, 3, 27, 68, 41, 10] },
];

describe('Sorting algorithms', () => {
  for (const algo of SORTING_ALGORITHMS) {
    describe(algo.name, () => {
      const maxCppLine = getCppCodeLines(algo.id).length;

      for (const testCase of TEST_CASES) {
        it(`sorts ${testCase.label} correctly without mutating input`, () => {
          const original = [...testCase.input];
          const expected = [...testCase.input].sort((a, b) => a - b);

          const rawResult = algo.rawSort(original);
          expect(rawResult).toEqual(expected);
          expect(original).toEqual(testCase.input);

          const steps = algo.stepSort(original);
          expect(steps.length).toBeGreaterThanOrEqual(1);
          expect(original).toEqual(testCase.input);

          const lastStep = steps[steps.length - 1];
          expect(lastStep.array).toEqual(expected);
          expect(lastStep.states.every((s) => s === 'sorted')).toBe(true);

          for (const step of steps) {
            expect(step.line).toBeGreaterThanOrEqual(1);
            expect(step.line).toBeLessThanOrEqual(maxCppLine);
          }
        });
      }
    });
  }

  it('Bubble Sort triggers early exit in O(n) comparisons on sorted input', () => {
    const steps = bubbleSortSteps([10, 20, 30, 40, 50]);
    const last = steps[steps.length - 1];
    expect(last.comparisons).toBe(4);
    expect(last.swaps).toBe(0);
    expect(last.writes).toBe(0);
    expect(last.line).toBe(13); // `break; // Early exit: already sorted`
  });

  it('Bubble Sort records exact worst-case counts on reversed input', () => {
    const steps = bubbleSortSteps([5, 4, 3, 2, 1]);
    const last = steps[steps.length - 1];
    expect(last.comparisons).toBe(10);
    expect(last.swaps).toBe(10);
    expect(last.writes).toBe(20);
  });

  it('Selection Sort performs at most n - 1 swaps', () => {
    const steps = selectionSortSteps([9, 8, 7, 6, 5, 4]);
    const last = steps[steps.length - 1];
    expect(last.swaps).toBeLessThanOrEqual(5);
    expect(last.comparisons).toBe(15);
  });
});
