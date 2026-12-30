import type { AlgorithmCatalogEntry } from '../types/algorithm';

/**
 * Central catalog of all 9 sorting and searching algorithms.
 * Maps each algorithm to its pure-TypeScript module and exported step function.
 */
export const ALGORITHM_CATALOG: AlgorithmCatalogEntry[] = [
  {
    id: 'bubble',
    name: 'Bubble Sort (Early Exit)',
    shortName: 'Bubble Sort',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/bubbleSort.ts',
    functionName: 'bubbleSortSteps',
    requiresSorted: false,
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    shortName: 'Selection',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/selectionSort.ts',
    functionName: 'selectionSortSteps',
    requiresSorted: false,
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    shortName: 'Insertion',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/insertionSort.ts',
    functionName: 'insertionSortSteps',
    requiresSorted: false,
  },
  {
    id: 'binary-insertion',
    name: 'Binary Insertion Sort',
    shortName: 'Binary Insertion',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/binaryInsertionSort.ts',
    functionName: 'binaryInsertionSortSteps',
    requiresSorted: false,
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    shortName: 'Merge Sort',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/mergeSort.ts',
    functionName: 'mergeSortSteps',
    requiresSorted: false,
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    shortName: 'Quick Sort',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/quickSort.ts',
    functionName: 'quickSortSteps',
    requiresSorted: false,
  },
  {
    id: 'linear',
    name: 'Linear Search',
    shortName: 'Linear Search',
    category: 'searching',
    filePath: 'src/algorithms/searching/linearSearch.ts',
    functionName: 'linearSearchSteps',
    requiresSorted: false,
  },
  {
    id: 'sorted-linear',
    name: 'Sorted Linear Search',
    shortName: 'Sorted Linear',
    category: 'searching',
    filePath: 'src/algorithms/searching/sortedLinearSearch.ts',
    functionName: 'sortedLinearSearchSteps',
    requiresSorted: true,
  },
  {
    id: 'binary',
    name: 'Binary Search',
    shortName: 'Binary Search',
    category: 'searching',
    filePath: 'src/algorithms/searching/binarySearch.ts',
    functionName: 'binarySearchSteps',
    requiresSorted: true,
  },
];

export function getAlgorithmMeta(id: string): AlgorithmCatalogEntry {
  return (
    ALGORITHM_CATALOG.find((entry) => entry.id === id) ?? ALGORITHM_CATALOG[0]
  );
}
