import type { AlgorithmId, AlgorithmStep } from '../types/algorithm';
import { binarySearchSteps } from './searching/binarySearch';
import { linearSearchSteps } from './searching/linearSearch';
import { sortedLinearSearchSteps } from './searching/sortedLinearSearch';
import { binaryInsertionSortSteps } from './sorting/binaryInsertionSort';
import { bubbleSortSteps } from './sorting/bubbleSort';
import { insertionSortSteps } from './sorting/insertionSort';
import { mergeSortSteps } from './sorting/mergeSort';
import { quickSortSteps } from './sorting/quickSort';
import { selectionSortSteps } from './sorting/selectionSort';

export interface RunStepsOptions {
  target?: number;
  autoSortForSearch?: boolean;
}

/**
 * Uniform dispatch helper mapping an AlgorithmId to its pure step generator.
 * Keeps UI components completely decoupled from individual algorithm files.
 */
export function runAlgorithmSteps(
  algorithmId: AlgorithmId,
  input: number[],
  options: RunStepsOptions = {},
): AlgorithmStep[] {
  const target = options.target ?? 0;
  const autoSort = options.autoSortForSearch ?? false;

  switch (algorithmId) {
    case 'bubble':
      return bubbleSortSteps(input);
    case 'selection':
      return selectionSortSteps(input);
    case 'insertion':
      return insertionSortSteps(input);
    case 'binary-insertion':
      return binaryInsertionSortSteps(input);
    case 'merge':
      return mergeSortSteps(input);
    case 'quick':
      return quickSortSteps(input);
    case 'linear':
      return linearSearchSteps(input, target);
    case 'sorted-linear':
      return sortedLinearSearchSteps(input, target, { autoSort });
    case 'binary':
      return binarySearchSteps(input, target, { autoSort });
  }
}
