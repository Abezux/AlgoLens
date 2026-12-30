import { Gauge, LineChart, Play, Square, Table2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BenchmarkChart,
  formatTimingMs,
} from '../components/benchmark/BenchmarkChart';
import { ALGORITHM_CATALOG, getAlgorithmMeta } from '../data/algorithmCatalog';
import { useBenchmarkRunner } from '../hooks/useBenchmarkRunner';
import type {
  AlgorithmCategory,
  AlgorithmId,
  InputPreset,
} from '../types/algorithm';
import {
  type ComplexityCurveId,
  DEFAULT_COMPLEXITY_CURVE,
} from '../utils/benchmarkMath';

const SORTING_SIZE_SETS: { label: string; sizes: number[] }[] = [
  { label: 'Fast (250 – 2,000)', sizes: [250, 500, 1000, 1500, 2000] },
  { label: 'Standard (500 – 4,000)', sizes: [500, 1000, 2000, 3000, 4000] },
  { label: 'Heavy (1,000 – 8,000)', sizes: [1000, 2000, 4000, 6000, 8000] },
];

const SEARCHING_SIZE_SETS: { label: string; sizes: number[] }[] = [
  {
    label: 'Medium (1k – 50k)',
    sizes: [1000, 5000, 15000, 30000, 50000],
  },
  {
    label: 'Large (10k – 250k)',
    sizes: [10000, 50000, 100000, 175000, 250000],
  },
];

const TRIAL_OPTIONS = [5, 7, 11];
const CURVE_OPTIONS: ComplexityCurveId[] = [
  'O(log n)',
  'O(n)',
  'O(n log n)',
  'O(n²)',
];

/**
 * Benchmark Lab:
 * Measures real execution time (without animation overhead) inside a Web Worker,
 * runs repeated trials per input size, reports medians, and plots results
 * alongside a fitted theoretical growth curve.
 */
export function BenchmarkPage() {
  const [category, setCategory] = useState<AlgorithmCategory>('sorting');
  const [selectedSorting, setSelectedSorting] = useState<AlgorithmId[]>([
    'bubble',
    'insertion',
    'merge',
    'quick',
  ]);
  const [selectedSearching, setSelectedSearching] = useState<AlgorithmId[]>([
    'linear',
    'sorted-linear',
    'binary',
  ]);
  const [sortSizeIdx, setSortSizeIdx] = useState<number>(1);
  const [searchSizeIdx, setSearchSizeIdx] = useState<number>(0);
  const [trials, setTrials] = useState<number>(7);
  const [preset, setPreset] = useState<Exclude<InputPreset, 'custom'>>('random');
  const [yScale, setYScale] = useState<'linear' | 'log'>('linear');
  const [theoreticalCurve, setTheoreticalCurve] =
    useState<ComplexityCurveId>('O(n²)');
  const [anchorAlgorithmId, setAnchorAlgorithmId] =
    useState<AlgorithmId>('bubble');

  // Snapshot configuration used for the latest completed/active benchmark run
  const [lastRunConfig, setLastRunConfig] = useState<{
    algorithms: AlgorithmId[];
    sizes: number[];
  } | null>(null);

  const runner = useBenchmarkRunner();

  const categoryAlgorithms = useMemo(
    () => ALGORITHM_CATALOG.filter((a) => a.category === category),
    [category],
  );
  const activeSelection =
    category === 'sorting' ? selectedSorting : selectedSearching;
  const activeSizes =
    category === 'sorting'
      ? SORTING_SIZE_SETS[sortSizeIdx].sizes
      : SEARCHING_SIZE_SETS[searchSizeIdx].sizes;

  const toggleAlgorithm = (id: AlgorithmId) => {
    const updater = (prev: AlgorithmId[]) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
    if (category === 'sorting') {
      setSelectedSorting(updater);
    } else {
      setSelectedSearching(updater);
    }
  };

  const handleChangeCategory = (nextCategory: AlgorithmCategory) => {
    if (runner.isRunning) return;
    setCategory(nextCategory);
    if (nextCategory === 'sorting') {
      setTheoreticalCurve('O(n²)');
      setAnchorAlgorithmId(selectedSorting[0] ?? 'bubble');
    } else {
      setTheoreticalCurve('O(n)');
      setAnchorAlgorithmId(selectedSearching[0] ?? 'linear');
    }
  };

  const handleRun = () => {
    if (activeSelection.length === 0) return;

    const anchor = activeSelection[0];
    setAnchorAlgorithmId(anchor);
    setTheoreticalCurve(DEFAULT_COMPLEXITY_CURVE[anchor]);
    setLastRunConfig({
      algorithms: [...activeSelection],
      sizes: [...activeSizes],
    });

    runner.runBenchmark({
      category,
      algorithms: activeSelection,
      sizes: activeSizes,
      trials,
      preset: category === 'searching' ? 'sorted' : preset,
    });
  };

  const displayAlgorithms = lastRunConfig?.algorithms ?? activeSelection;
  const displaySizes = lastRunConfig?.sizes ?? activeSizes;

  return (
    <div className="flex flex-col gap-3">
      {/* Configuration Header */}
      <section
        aria-label="Benchmark configuration"
        className="flex flex-col gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge
              className="h-5 w-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <div>
              <h1 className="text-base font-semibold text-[var(--color-foreground)]">
                Benchmark Lab (Web Worker)
              </h1>
              <p className="text-xs text-[var(--color-muted-foreground)]">
                Measures uninstrumented execution via{' '}
                <code className="font-mono-tech">performance.now()</code> across
                repeated trials and reports median time.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {runner.isRunning ? (
              <button
                type="button"
                onClick={runner.cancelBenchmark}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--color-destructive)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-on-destructive)] transition-opacity duration-150 hover:opacity-90"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRun}
                disabled={activeSelection.length === 0}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-on-primary)] transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Run Benchmark</span>
              </button>
            )}
          </div>
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-3 md:grid-cols-12">
          {/* Mode + Presets */}
          <div className="flex flex-col gap-2 md:col-span-4">
            <div>
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
                Benchmark Suite
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['sorting', 'searching'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    disabled={runner.isRunning}
                    onClick={() => handleChangeCategory(cat)}
                    aria-pressed={category === cat}
                    className={`min-h-9 cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold capitalize transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
                      category === cat
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                        : 'border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-ink)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="bench-sizes"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
                >
                  Size Range
                </label>
                <select
                  id="bench-sizes"
                  disabled={runner.isRunning}
                  value={category === 'sorting' ? sortSizeIdx : searchSizeIdx}
                  onChange={(e) =>
                    category === 'sorting'
                      ? setSortSizeIdx(Number(e.target.value))
                      : setSearchSizeIdx(Number(e.target.value))
                  }
                  className="min-h-9 w-full cursor-pointer rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2 py-1 text-xs font-medium text-[var(--color-ink)]"
                >
                  {(category === 'sorting'
                    ? SORTING_SIZE_SETS
                    : SEARCHING_SIZE_SETS
                  ).map((set, idx) => (
                    <option key={set.label} value={idx}>
                      {set.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="bench-trials"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
                >
                  Median Trials
                </label>
                <select
                  id="bench-trials"
                  disabled={runner.isRunning}
                  value={trials}
                  onChange={(e) => setTrials(Number(e.target.value))}
                  className="min-h-9 w-full cursor-pointer rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2 py-1 font-mono-tech text-xs font-medium text-[var(--color-ink)]"
                >
                  {TRIAL_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t} runs / size
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {category === 'sorting' && (
              <div>
                <label
                  htmlFor="bench-preset"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
                >
                  Input Distribution
                </label>
                <select
                  id="bench-preset"
                  disabled={runner.isRunning}
                  value={preset}
                  onChange={(e) =>
                    setPreset(
                      e.target.value as Exclude<InputPreset, 'custom'>,
                    )
                  }
                  className="min-h-9 w-full cursor-pointer rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2 py-1 text-xs font-medium text-[var(--color-ink)]"
                >
                  <option value="random">Random</option>
                  <option value="sorted">Already Sorted</option>
                  <option value="reversed">Reversed (Worst for O(n²))</option>
                  <option value="nearly-sorted">Nearly Sorted (5% swaps)</option>
                </select>
              </div>
            )}
          </div>

          {/* Algorithm Multi-Select Checkboxes */}
          <div className="md:col-span-8">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
              Algorithms to Measure ({activeSelection.length} selected)
            </span>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {categoryAlgorithms.map((algo) => {
                const checked = activeSelection.includes(algo.id);
                return (
                  <label
                    key={algo.id}
                    className={`flex min-h-9 cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                      checked
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-ink)]'
                        : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-muted-foreground)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={runner.isRunning}
                      onChange={() => toggleAlgorithm(algo.id)}
                      className="h-4 w-4 cursor-pointer accent-[var(--color-primary)]"
                    />
                    <span className="truncate">{algo.name}</span>
                  </label>
                );
              })}
            </div>
            {activeSelection.length === 0 && (
              <p
                role="alert"
                className="mt-2 text-xs font-medium text-[var(--color-destructive)]"
              >
                Select at least one algorithm to run the benchmark.
              </p>
            )}
          </div>
        </div>

        {/* Live Worker Progress */}
        {runner.isRunning && runner.progress && (
          <div
            aria-live="polite"
            className="flex flex-col gap-1.5 border-t border-[var(--color-border)] pt-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--color-ink)]">
                Measuring{' '}
                <strong>
                  {getAlgorithmMeta(runner.progress.currentAlgorithm).shortName}
                </strong>{' '}
                at n = {runner.progress.currentSize}...
              </span>
              <span className="font-mono-tech tabular-nums text-[var(--color-muted-foreground)]">
                {runner.progress.completed} / {runner.progress.total}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-muted)]">
              <div
                className="h-full bg-[var(--color-primary)] transition-all duration-150"
                style={{
                  width: `${Math.round(
                    (runner.progress.completed /
                      Math.max(1, runner.progress.total)) *
                      100,
                  )}%`,
                }}
              />
            </div>
          </div>
        )}

        {runner.error && (
          <p
            role="alert"
            className="rounded border border-[var(--color-destructive)]/40 bg-[var(--color-destructive)]/10 px-2.5 py-1.5 text-xs font-medium text-[var(--color-destructive)]"
          >
            {runner.error}
          </p>
        )}
      </section>

      {/* Two-Column Analytics Grid: Median Table + Line Chart */}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        {/* Results Table */}
        <section
          aria-label="Median run time table"
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs xl:col-span-5"
        >
          <div className="mb-2 flex items-center justify-between border-b border-[var(--color-border)] pb-2">
            <div className="flex items-center gap-1.5">
              <Table2
                className="h-4 w-4 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <h2 className="font-mono-tech text-sm font-semibold text-[var(--color-foreground)]">
                Median Run Time Table
              </h2>
            </div>
            {runner.results.length > 0 && (
              <span className="font-mono-tech text-[11px] text-[var(--color-muted-foreground)]">
                {trials} trials &bull; median
              </span>
            )}
          </div>

          {runner.results.length === 0 ? (
            <div className="flex h-72 items-center justify-center rounded border border-dashed border-[var(--color-border-strong)] bg-[var(--color-background)] p-4 text-center text-xs text-[var(--color-muted-foreground)]">
              Click <strong>Run Benchmark</strong> above to measure real median
              timings in a Web Worker. No synthetic numbers are generated.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-border-strong)] bg-[var(--color-muted)] text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
                    <th className="px-2.5 py-2">Size (n)</th>
                    {displayAlgorithms.map((algId) => (
                      <th key={algId} className="px-2.5 py-2 font-mono-tech">
                        {getAlgorithmMeta(algId).shortName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displaySizes.map((size) => (
                    <tr
                      key={size}
                      className="border-b border-[var(--color-border)] hover:bg-[var(--color-muted)]/60"
                    >
                      <td className="px-2.5 py-2 font-mono-tech font-semibold tabular-nums text-[var(--color-foreground)]">
                        {size.toLocaleString()}
                      </td>
                      {displayAlgorithms.map((algId) => {
                        const cell = runner.results.find(
                          (r) => r.algorithmId === algId && r.size === size,
                        );
                        return (
                          <td
                            key={algId}
                            title={
                              cell
                                ? `min ${formatTimingMs(cell.minMs)}, max ${formatTimingMs(cell.maxMs)} (${cell.batchIterations}x batch)`
                                : undefined
                            }
                            className="px-2.5 py-2 font-mono-tech tabular-nums text-[var(--color-ink)]"
                          >
                            {cell ? formatTimingMs(cell.medianMs) : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Measured vs Theoretical Growth Curve */}
        <section
          aria-label="Measured time versus theoretical growth chart"
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs xl:col-span-7"
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2">
            <div className="flex items-center gap-1.5">
              <LineChart
                className="h-4 w-4 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <h2 className="font-mono-tech text-sm font-semibold text-[var(--color-foreground)]">
                Measured Time vs. Theoretical Growth Curve
              </h2>
            </div>

            {runner.results.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <label className="flex items-center gap-1 text-[var(--color-muted-foreground)]">
                  <span>Curve:</span>
                  <select
                    value={theoreticalCurve}
                    onChange={(e) =>
                      setTheoreticalCurve(e.target.value as ComplexityCurveId)
                    }
                    className="cursor-pointer rounded border border-[var(--color-border-strong)] bg-[var(--color-background)] px-1.5 py-0.5 font-mono-tech text-xs text-[var(--color-ink)]"
                  >
                    {CURVE_OPTIONS.map((curve) => (
                      <option key={curve} value={curve}>
                        {curve}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-1 text-[var(--color-muted-foreground)]">
                  <span>Fit to:</span>
                  <select
                    value={anchorAlgorithmId}
                    onChange={(e) =>
                      setAnchorAlgorithmId(e.target.value as AlgorithmId)
                    }
                    className="cursor-pointer rounded border border-[var(--color-border-strong)] bg-[var(--color-background)] px-1.5 py-0.5 font-mono-tech text-xs text-[var(--color-ink)]"
                  >
                    {displayAlgorithms.map((algId) => (
                      <option key={algId} value={algId}>
                        {getAlgorithmMeta(algId).shortName}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="inline-flex overflow-hidden rounded border border-[var(--color-border-strong)]">
                  {(['linear', 'log'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setYScale(mode)}
                      aria-pressed={yScale === mode}
                      className={`cursor-pointer px-2 py-0.5 font-mono-tech text-[11px] uppercase ${
                        yScale === mode
                          ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                          : 'bg-[var(--color-background)] text-[var(--color-ink)]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {runner.results.length === 0 ? (
            <div className="flex h-72 items-center justify-center rounded border border-dashed border-[var(--color-border-strong)] bg-[var(--color-background)] p-4 text-center text-xs text-[var(--color-muted-foreground)]">
              Measured curves and fitted theoretical{' '}
              <code className="mx-1 font-mono-tech">c · f(n)</code> reference
              lines will appear here after running a benchmark.
            </div>
          ) : (
            <BenchmarkChart
              results={runner.results}
              algorithms={displayAlgorithms}
              sizes={displaySizes}
              theoreticalCurve={theoreticalCurve}
              anchorAlgorithmId={anchorAlgorithmId}
              yScale={yScale}
            />
          )}
        </section>
      </div>
    </div>
  );
}
