# AlgoLens

Interactive sorting and searching execution trace, side-by-side comparison, and Web Worker benchmark suite built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

Live site: https://abezux.github.io/AlgoLens/

---

## Algorithms

Pure TypeScript implementations live in `src/algorithms/` with zero React dependencies. Each algorithm exports a step-trace generator (`*Steps`) for UI replay and an uninstrumented implementation for benchmarking and tests.

| Algorithm | File | Step Function | Direct Function |
|---|---|---|---|
| Bubble Sort (Early Exit) | `src/algorithms/sorting/bubbleSort.ts` | `bubbleSortSteps` | `bubbleSort` |
| Selection Sort | `src/algorithms/sorting/selectionSort.ts` | `selectionSortSteps` | `selectionSort` |
| Insertion Sort | `src/algorithms/sorting/insertionSort.ts` | `insertionSortSteps` | `insertionSort` |
| Binary Insertion Sort | `src/algorithms/sorting/binaryInsertionSort.ts` | `binaryInsertionSortSteps` | `binaryInsertionSort` |
| Merge Sort | `src/algorithms/sorting/mergeSort.ts` | `mergeSortSteps` | `mergeSort` |
| Quick Sort | `src/algorithms/sorting/quickSort.ts` | `quickSortSteps` | `quickSort` |
| Linear Search | `src/algorithms/searching/linearSearch.ts` | `linearSearchSteps` | `linearSearch` |
| Sorted Linear Search | `src/algorithms/searching/sortedLinearSearch.ts` | `sortedLinearSearchSteps` | `sortedLinearSearch` |
| Binary Search | `src/algorithms/searching/binarySearch.ts` | `binarySearchSteps` | `binarySearch` |

---

## Quick Start

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit tests
npm run build    # Typecheck and build production bundle
```

---

## Key Features

- **Execution Trace:** Play, pause, step forward/back, scrub, and adjust delay (`Space`, `ArrowLeft`, `ArrowRight`, `R`), synced line-by-line with C++ reference code, live counters (`comparisons`, `swaps`, `writes`, `pass`, `low`/`mid`/`high`), complexity metadata, and pattern-coded bar states.
- **Input Controls & Validation:** Preset generators (`random`, `sorted`, `reversed`, `nearly-sorted`), array size control, custom input validation (including empty arrays), and sorted-input enforcement (reject or auto-sort) for Binary Search and Sorted Linear Search.
- **Benchmark (Web Worker):** Measures uninstrumented run times across multiple input sizes off the main thread via `performance.now()`, reports trial medians, and plots results against fitted theoretical Big-O curves.
- **Compare Mode:** Runs two selected algorithms concurrently on the same dataset with unified playback controls.

---

## Project Structure

```text
src/
├── algorithms/   # Pure TS sorting & searching modules + step dispatcher
├── components/   # Reusable UI, stage, code trace, and chart components
├── data/         # Algorithm catalog, C++ snippets, and complexity metadata
├── hooks/        # Step player and Web Worker benchmark runner hooks
├── pages/        # Trace, Benchmark, and Compare views
├── types/        # Shared TypeScript interfaces
├── utils/        # Array generators/validators and benchmark math helpers
└── workers/      # Dedicated Web Worker for real-time benchmarking
tests/            # Vitest suites covering sorting, searching, and helpers
```
