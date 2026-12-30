import type { AlgorithmCatalogEntry } from '../types/algorithm';

/**
 * Central catalog of all 9 required algorithms (6 sorting + 3 searching).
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
    implemented: true,
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    shortName: 'Selection',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/selectionSort.ts',
    functionName: 'selectionSortSteps',
    requiresSorted: false,
    implemented: true,
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    shortName: 'Insertion',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/insertionSort.ts',
    functionName: 'insertionSortSteps',
    requiresSorted: false,
    implemented: true,
  },
  {
    id: 'binary-insertion',
    name: 'Binary Insertion Sort',
    shortName: 'Binary Insertion',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/binaryInsertionSort.ts',
    functionName: 'binaryInsertionSortSteps',
    requiresSorted: false,
    implemented: true,
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    shortName: 'Merge Sort',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/mergeSort.ts',
    functionName: 'mergeSortSteps',
    requiresSorted: false,
    implemented: true,
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    shortName: 'Quick Sort',
    category: 'sorting',
    filePath: 'src/algorithms/sorting/quickSort.ts',
    functionName: 'quickSortSteps',
    requiresSorted: false,
    implemented: true,
  },
  {
    id: 'linear',
    name: 'Linear Search',
    shortName: 'Linear Search',
    category: 'searching',
    filePath: 'src/algorithms/searching/linearSearch.ts',
    functionName: 'linearSearchSteps',
    requiresSorted: false,
    implemented: true,
  },
  {
    id: 'sorted-linear',
    name: 'Sorted Linear Search',
    shortName: 'Sorted Linear',
    category: 'searching',
    filePath: 'src/algorithms/searching/sortedLinearSearch.ts',
    functionName: 'sortedLinearSearchSteps',
    requiresSorted: true,
    implemented: true,
  },
  {
    id: 'binary',
    name: 'Binary Search',
    shortName: 'Binary Search',
    category: 'searching',
    filePath: 'src/algorithms/searching/binarySearch.ts',
    functionName: 'binarySearchSteps',
    requiresSorted: true,
    implemented: true,
  },
];

export function getAlgorithmMeta(id: string): AlgorithmCatalogEntry {
  return (
    ALGORITHM_CATALOG.find((entry) => entry.id === id) ?? ALGORITHM_CATALOG[0]
  );
}
