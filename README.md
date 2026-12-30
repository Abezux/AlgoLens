# AlgoLens — Algorithm Profiler & Trace Workbench

A fast, telemetry-dense **Algorithm Visualizer & Benchmark Workbench** built with **React + TypeScript + Vite + Tailwind CSS** (light-mode engineering theme).

Live deployment (GitHub Pages): `https://abezux.github.io/AlgoLens/`

Designed for C++ students learning Data Structures & Algorithms: every sorting and searching algorithm lives in a standalone, pure TypeScript module with **zero React code** and yields immutable step snapshots that the UI simply replays.

---

## Algorithm → File → Function Map

| Algorithm | Category | Pure TS File | Step Function (UI Trace) | Direct Function (Benchmark / Tests) |
|---|---|---|---|---|
| Bubble Sort (Early Exit) | Sorting | `src/algorithms/sorting/bubbleSort.ts` | `bubbleSortSteps` | `bubbleSort` |
| Selection Sort | Sorting | `src/algorithms/sorting/selectionSort.ts` | `selectionSortSteps` | `selectionSort` |
| Insertion Sort | Sorting | `src/algorithms/sorting/insertionSort.ts` | `insertionSortSteps` | `insertionSort` |
| Binary Insertion Sort | Sorting | `src/algorithms/sorting/binaryInsertionSort.ts` | `binaryInsertionSortSteps` | `binaryInsertionSort` |
| Merge Sort | Sorting | `src/algorithms/sorting/mergeSort.ts` | `mergeSortSteps` | `mergeSort` |
| Quick Sort | Sorting | `src/algorithms/sorting/quickSort.ts` | `quickSortSteps` | `quickSort` |
| Linear Search | Searching | `src/algorithms/searching/linearSearch.ts` | `linearSearchSteps` | `linearSearch` |
| Sorted Linear Search | Searching | `src/algorithms/searching/sortedLinearSearch.ts` | `sortedLinearSearchSteps` | `sortedLinearSearch` |
| Binary Search | Searching | `src/algorithms/searching/binarySearch.ts` | `binarySearchSteps` | `binarySearch` |

---

## How to Run

### Prerequisites
- Node.js `>= 18` and npm

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run unit tests (Vitest)
npm test

# 4. Typecheck & build production bundle
npm run build

# 5. Build specifically for GitHub Pages (/AlgoLens/ subpath)
npm run build:pages
```

---

## Features

1. **Interactive Visualizer**
   - Presets (`Random`, `Sorted`, `Reversed`, `Nearly Sorted`), size slider (`5–40`), custom comma/space-separated input (handles empty and invalid input), and search target input.
   - Sorted-input protection for **Binary Search** and **Sorted Linear Search**: rejects unsorted arrays by default with a 1-click **Sort Array Ascending** action, or enables **Auto-sort unsorted input**.
   - Full playback: **Play / Pause**, **Step Forward**, **Step Back**, **Reset**, step scrubber, and delay speed slider (`30ms–900ms`).
   - Colorblind-safe bar states pairing hue + surface texture + code badge (`default`, `comparing` `CMP`, `swapping` `SWP`, `sorted` `OK`, `found` `HIT`, `eliminated` `OUT`), plus `L` / `M` / `H` / `P` / `i` index pointers.
   - Live counters (`Comparisons`, `Swaps`, `Writes`, `Pass`, `Step`, and `low / mid / high` for Binary Search / Binary Insertion Sort).
   - Synchronized **C++ Reference Trace** (active line highlighted per step) + **Complexity & Theory Panel** (Best/Average/Worst Big-O, space, stability, in-place, when to use, pros & cons).

2. **Real-Time Benchmark Lab (`Web Worker`)**
   - Runs uninstrumented sorting/searching algorithms off the main thread in `src/workers/benchmark.worker.ts` using `performance.now()`.
   - Repeats `5`, `7`, or `11` trials per input size and reports real **medians** (never synthetic timings).
   - Displays a median run-time table alongside an accessible SVG line chart (distinct colors, dash patterns, and marker shapes; Linear/Log10 Y-axis toggle) overlaid with a least-squares-fitted theoretical Big-O curve (`O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`).

3. **Side-by-Side Compare Mode**
   - Runs any two selected algorithms concurrently on the exact same input array with synchronized playback, shared legend, live counters, and per-pane C++ active-line tracking.

4. **Accessibility**
   - Light-mode-only high-contrast developer palette (`IBM Plex Sans` + `JetBrains Mono`).
   - Keyboard shortcuts on Trace and Compare pages: `Space` (Play/Pause), `ArrowLeft` / `ArrowRight` (Step Back / Forward), `R` (Reset), plus skip-to-content link and visible focus rings.

---

## Project Structure

```text
src/
├── algorithms/
│   ├── helpers.ts                  # Shared pure helpers (isSortedAscending, createBarStates)
│   ├── runAlgorithmSteps.ts        # Step-trace dispatcher by AlgorithmId
│   ├── sorting/                    # 6 pure TS sorting modules (no React)
│   └── searching/                  # 3 pure TS searching modules (no React)
├── components/
│   ├── benchmark/                  # Accessible BenchmarkChart SVG plot
│   ├── layout/                     # AppHeader navigation, shortcuts bar, theme toggle
│   └── visualizer/                 # ControlPanel, MetricsStrip, VisualizerStage, BarLegend, PlaybackBar, CodePanel, TheoryPanel
├── data/
│   ├── algorithmCatalog.ts         # Algorithm metadata & file/function mapping
│   ├── cppCodeData.ts              # C++ reference snippets synced line-by-line
│   └── theoryData.ts               # Big-O, stability, space, and trade-offs
├── hooks/
│   ├── useAlgorithmPlayer.ts       # Replay cursor, auto-play timer, step back/forward
│   └── useBenchmarkRunner.ts       # Web Worker lifecycle + cancellation
├── pages/
│   ├── VisualizerPage.tsx
│   ├── BenchmarkPage.tsx
│   └── ComparePage.tsx
├── types/
│   └── algorithm.ts                # Core TypeScript contracts
├── utils/
│   ├── arrayInput.ts               # Array preset generator & safe custom input parser
│   └── benchmarkMath.ts            # Median calculation & theoretical curve fitting
└── workers/
    └── benchmark.worker.ts         # Web Worker measuring real run times
tests/
├── sorting.test.ts
├── searching.test.ts
└── helpers.test.ts
```
