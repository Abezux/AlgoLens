import { ArrowUpDown, Columns2, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSortedAscending } from '../algorithms/helpers';
import { runAlgorithmSteps } from '../algorithms/runAlgorithmSteps';
import { BarLegend } from '../components/visualizer/BarLegend';
import { PlaybackBar } from '../components/visualizer/PlaybackBar';
import { VisualizerStage } from '../components/visualizer/VisualizerStage';
import { ALGORITHM_CATALOG, getAlgorithmMeta } from '../data/algorithmCatalog';
import { getCppCodeLines } from '../data/cppCodeData';
import { getAlgorithmTheory } from '../data/theoryData';
import type {
  AlgorithmCatalogEntry,
  AlgorithmId,
  AlgorithmStep,
  InputPreset,
} from '../types/algorithm';
import {
  generatePresetArray,
  parseCustomArrayInput,
} from '../utils/arrayInput';

const PRESET_OPTIONS: { id: Exclude<InputPreset, 'custom'>; label: string }[] = [
  { id: 'random', label: 'Random' },
  { id: 'sorted', label: 'Sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'nearly-sorted', label: 'Nearly Sorted' },
];

interface ComparePaneProps {
  label: string;
  meta: AlgorithmCatalogEntry;
  steps: AlgorithmStep[];
  globalStep: number;
  fallbackArray: number[];
  isRejectedUnsorted: boolean;
}

function ComparePane({
  label,
  meta,
  steps,
  globalStep,
  fallbackArray,
  isRejectedUnsorted,
}: ComparePaneProps) {
  const theory = useMemo(() => getAlgorithmTheory(meta.id), [meta.id]);
  const cppLines = useMemo(() => getCppCodeLines(meta.id), [meta.id]);

  const localIndex =
    steps.length > 0 ? Math.min(globalStep, steps.length - 1) : 0;
  const currentStep = steps[localIndex] ?? null;
  const isFinished =
    !isRejectedUnsorted &&
    steps.length > 0 &&
    globalStep >= steps.length - 1;

  const activeLineNumber = currentStep?.line ?? 0;
  const activeLineText =
    activeLineNumber >= 1 ? (cppLines[activeLineNumber - 1] ?? '').trim() : '';

  const showPointers =
    meta.category === 'searching' || meta.id === 'binary-insertion';

  return (
    <section
      aria-label={`${label}: ${meta.name}`}
      className="flex min-w-0 flex-col gap-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            {label} &bull; Avg {theory.averageTime}
          </span>
          <h2 className="truncate font-mono-tech text-sm font-bold text-[var(--color-foreground)]">
            {meta.name}
          </h2>
        </div>

        <span
          className={`rounded px-2 py-0.5 font-mono-tech text-[11px] font-semibold ${
            isRejectedUnsorted
              ? 'bg-[var(--color-destructive)]/15 text-[var(--color-destructive)]'
              : isFinished
                ? 'bg-[var(--bar-sorted)]/20 text-[var(--bar-sorted)]'
                : 'bg-[var(--color-muted)] text-[var(--color-ink)]'
          }`}
        >
          {isRejectedUnsorted
            ? 'Rejected (Unsorted)'
            : isFinished
              ? `Finished (${steps.length} steps)`
              : `Step ${steps.length > 0 ? localIndex + 1 : 0} / ${steps.length}`}
        </span>
      </div>

      {/* Compact Metrics Row */}
      <div className="grid grid-cols-4 gap-1.5">
        {[
          { k: 'Comparisons', v: currentStep?.comparisons ?? 0 },
          { k: 'Swaps', v: currentStep?.swaps ?? 0 },
          { k: 'Writes', v: currentStep?.writes ?? 0 },
          { k: 'Pass', v: currentStep?.pass ?? 0 },
        ].map((item) => (
          <div
            key={item.k}
            className="rounded border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-1"
          >
            <div className="text-[10px] font-semibold uppercase text-[var(--color-muted-foreground)]">
              {item.k}
            </div>
            <div className="font-mono-tech text-sm font-bold tabular-nums text-[var(--color-foreground)]">
              {item.v}
            </div>
          </div>
        ))}
      </div>

      {showPointers && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1 font-mono-tech text-[11px] tabular-nums text-[var(--color-ink)]">
          <span>
            L={currentStep?.pointers?.low ?? '—'} &bull; M=
            {currentStep?.pointers?.mid ?? '—'} &bull; H=
            {currentStep?.pointers?.high ?? '—'}
          </span>
          {currentStep?.foundIndex !== undefined &&
            currentStep.foundIndex !== null && (
              <strong className="text-[var(--color-foreground)]">
                {currentStep.foundIndex >= 0
                  ? `Found @ ${currentStep.foundIndex}`
                  : 'Not Found (-1)'}
              </strong>
            )}
        </div>
      )}

      <VisualizerStage
        hideLegend
        array={currentStep?.array ?? fallbackArray}
        states={
          currentStep?.states ?? fallbackArray.map(() => 'default' as const)
        }
        pointers={currentStep?.pointers}
        description={
          currentStep?.description ?? 'Configure valid input above to compare.'
        }
      />

      {/* Synchronized 1-line C++ Trace Pill */}
      <div className="flex items-center gap-2 overflow-x-auto rounded border border-[var(--color-border)] bg-[var(--code-bg)] px-2.5 py-1.5 font-mono-tech text-[11px] text-[var(--color-ink)]">
        <span className="shrink-0 rounded bg-[var(--code-active-bg)] px-1.5 py-0.5 font-semibold text-[var(--color-foreground)]">
          L{activeLineNumber || '—'}
        </span>
        <code className="truncate">{activeLineText || '// idle'}</code>
      </div>
    </section>
  );
}

/**
 * Side-by-side comparison mode: runs two selected algorithms concurrently
 * on the exact same input dataset with unified playback controls.
 */
export function ComparePage() {
  const [algoA, setAlgoA] = useState<AlgorithmId>('bubble');
  const [algoB, setAlgoB] = useState<AlgorithmId>('quick');
  const [preset, setPreset] = useState<InputPreset>('random');
  const [arraySize, setArraySize] = useState<number>(12);
  const [sharedArray, setSharedArray] = useState<number[]>(() =>
    generatePresetArray('random', 12),
  );
  const [customInputText, setCustomInputText] = useState<string>(() =>
    sharedArray.join(', '),
  );
  const [targetValue, setTargetValue] = useState<string>('54');
  const [autoSortForSearch, setAutoSortForSearch] = useState<boolean>(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );

  // Unified playback state
  const [globalStep, setGlobalStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(240);

  const metaA = getAlgorithmMeta(algoA);
  const metaB = getAlgorithmMeta(algoB);
  const anySearching =
    metaA.category === 'searching' || metaB.category === 'searching';
  const anyRequiresSorted = metaA.requiresSorted || metaB.requiresSorted;

  const parsedTarget = useMemo(() => {
    const trimmed = targetValue.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : null;
  }, [targetValue]);

  const targetError =
    anySearching && parsedTarget === null
      ? 'Enter a valid finite number for the search target.'
      : null;

  const isInputSorted = useMemo(
    () => isSortedAscending(sharedArray),
    [sharedArray],
  );
  const rejectedA =
    metaA.requiresSorted && !isInputSorted && !autoSortForSearch;
  const rejectedB =
    metaB.requiresSorted && !isInputSorted && !autoSortForSearch;
  const anyRejected = rejectedA || rejectedB;

  const stepsA = useMemo(() => {
    if (metaA.category === 'searching' && parsedTarget === null) return [];
    return runAlgorithmSteps(algoA, sharedArray, {
      target: parsedTarget ?? 0,
      autoSortForSearch,
    });
  }, [algoA, metaA.category, sharedArray, parsedTarget, autoSortForSearch]);

  const stepsB = useMemo(() => {
    if (metaB.category === 'searching' && parsedTarget === null) return [];
    return runAlgorithmSteps(algoB, sharedArray, {
      target: parsedTarget ?? 0,
      autoSortForSearch,
    });
  }, [algoB, metaB.category, sharedArray, parsedTarget, autoSortForSearch]);

  const totalSteps = Math.max(stepsA.length, stepsB.length);
  const maxStepIndex = Math.max(0, totalSteps - 1);

  // Reset unified cursor whenever either trace regenerates
  useEffect(() => {
    setIsPlaying(false);
    setGlobalStep(0);
  }, [stepsA, stepsB]);

  // Synchronized timer tick
  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    if (globalStep >= maxStepIndex) {
      setIsPlaying(false);
      return;
    }

    const timerId = window.setTimeout(() => {
      setGlobalStep((prev) => {
        const next = Math.min(maxStepIndex, prev + 1);
        if (next >= maxStepIndex) setIsPlaying(false);
        return next;
      });
    }, speedMs);

    return () => window.clearTimeout(timerId);
  }, [isPlaying, globalStep, maxStepIndex, totalSteps, speedMs]);

  const togglePlay = useCallback(() => {
    if (totalSteps <= 1 || targetError !== null) return;
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (globalStep >= maxStepIndex) setGlobalStep(0);
      setIsPlaying(true);
    }
  }, [isPlaying, totalSteps, targetError, globalStep, maxStepIndex]);

  const stepBack = useCallback(() => {
    setIsPlaying(false);
    setGlobalStep((prev) => Math.max(0, prev - 1));
  }, []);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setGlobalStep((prev) => Math.min(maxStepIndex, prev + 1));
  }, [maxStepIndex]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setGlobalStep(0);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (targetError !== null) return;

      if (event.code === 'Space') {
        if (tag === 'BUTTON') return;
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepForward();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBack();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        reset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [targetError, togglePlay, stepForward, stepBack, reset]);

  const handleSelectPreset = (nextPreset: Exclude<InputPreset, 'custom'>) => {
    const nextArray = generatePresetArray(nextPreset, arraySize);
    setPreset(nextPreset);
    setSharedArray(nextArray);
    setCustomInputText(nextArray.join(', '));
    setValidationMessage(null);
  };

  const handleChangeArraySize = (nextSize: number) => {
    setArraySize(nextSize);
    const activePreset: Exclude<InputPreset, 'custom'> =
      preset === 'custom' ? 'random' : preset;
    const nextArray = generatePresetArray(activePreset, nextSize);
    setPreset(activePreset);
    setSharedArray(nextArray);
    setCustomInputText(nextArray.join(', '));
    setValidationMessage(null);
  };

  const handleApplyCustom = () => {
    const parsed = parseCustomArrayInput(customInputText);
    if (!parsed.ok) {
      setValidationMessage(parsed.error);
      return;
    }
    setValidationMessage(null);
    setPreset('custom');
    setSharedArray(parsed.values);
    if (parsed.values.length >= 5 && parsed.values.length <= 40) {
      setArraySize(parsed.values.length);
    }
  };

  const handleSortSharedNow = () => {
    const sorted = [...sharedArray].sort((a, b) => a - b);
    setSharedArray(sorted);
    setCustomInputText(sorted.join(', '));
    setPreset('sorted');
    setValidationMessage(null);
  };

  const sortingAlgos = ALGORITHM_CATALOG.filter((a) => a.category === 'sorting');
  const searchingAlgos = ALGORITHM_CATALOG.filter(
    (a) => a.category === 'searching',
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Header + Shared Config */}
      <section
        aria-label="Compare mode configuration"
        className="flex flex-col gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Columns2
              className="h-5 w-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <div>
              <h1 className="text-base font-semibold text-[var(--color-foreground)]">
                Side-by-Side Comparison
              </h1>
              <p className="text-xs text-[var(--color-muted-foreground)]">
                Compare two algorithms concurrently on the exact same input
                array.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-3 lg:grid-cols-12 lg:items-end">
          {/* Algorithm A */}
          <div className="lg:col-span-3">
            <label
              htmlFor="compare-algo-a"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
            >
              Algorithm A (Left)
            </label>
            <select
              id="compare-algo-a"
              value={algoA}
              onChange={(e) => setAlgoA(e.target.value as AlgorithmId)}
              className="min-h-9 w-full cursor-pointer rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2.5 py-1.5 font-mono-tech text-base font-medium text-[var(--color-ink)] sm:text-sm"
            >
              <optgroup label="Sorting">
                {sortingAlgos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Searching">
                {searchingAlgos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Algorithm B */}
          <div className="lg:col-span-3">
            <label
              htmlFor="compare-algo-b"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
            >
              Algorithm B (Right)
            </label>
            <select
              id="compare-algo-b"
              value={algoB}
              onChange={(e) => setAlgoB(e.target.value as AlgorithmId)}
              className="min-h-9 w-full cursor-pointer rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2.5 py-1.5 font-mono-tech text-base font-medium text-[var(--color-ink)] sm:text-sm"
            >
              <optgroup label="Sorting">
                {sortingAlgos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Searching">
                {searchingAlgos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Shared Presets */}
          <div className="lg:col-span-3">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
              Shared Dataset (n = {sharedArray.length})
            </span>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
              {PRESET_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectPreset(opt.id)}
                  aria-pressed={preset === opt.id}
                  className={`min-h-9 cursor-pointer rounded-md border px-1.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                    preset === opt.id
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                      : 'border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Size & Custom Input */}
          <div className="flex flex-wrap items-end gap-2 lg:col-span-3">
            <div className="w-20 shrink-0">
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase text-[var(--color-muted-foreground)]">
                <label htmlFor="compare-size">Size</label>
                <span className="font-mono-tech tabular-nums text-[var(--color-ink)]">
                  {arraySize}
                </span>
              </div>
              <input
                id="compare-size"
                type="range"
                min={5}
                max={40}
                value={arraySize}
                onChange={(e) => handleChangeArraySize(Number(e.target.value))}
                className="h-9 w-full cursor-pointer accent-[var(--color-primary)]"
              />
            </div>

            <div className="min-w-0 flex-1">
              <label
                htmlFor="compare-custom-array"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
              >
                Custom
              </label>
              <input
                id="compare-custom-array"
                type="text"
                value={customInputText}
                onChange={(e) => setCustomInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (!e.nativeEvent.isComposing && e.keyCode !== 229) {
                      handleApplyCustom();
                    }
                  }
                }}
                className="min-h-9 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2 py-1 font-mono-tech text-base text-[var(--color-ink)] sm:text-xs"
              />
            </div>

            {anySearching && (
              <div className="w-20 shrink-0">
                <label
                  htmlFor="compare-target"
                  className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase text-[var(--color-muted-foreground)]"
                >
                  <Search className="h-3 w-3" aria-hidden="true" />
                  Target
                </label>
                <input
                  id="compare-target"
                  type="number"
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  className="min-h-9 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2 py-1 font-mono-tech text-base text-[var(--color-ink)] sm:text-xs"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleApplyCustom}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-md bg-[var(--color-accent)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-on-accent)] hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Apply</span>
            </button>
          </div>
        </div>

        {anyRequiresSorted && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2 text-xs">
            <span className="text-[var(--color-muted-foreground)]">
              Sorted input required for Binary Search / Sorted Linear Search.
            </span>
            <label className="flex cursor-pointer items-center gap-2 font-medium text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={autoSortForSearch}
                onChange={(e) => setAutoSortForSearch(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-[var(--color-primary)]"
              />
              <span>Auto-sort unsorted input</span>
            </label>
          </div>
        )}

        {(validationMessage || targetError) && (
          <p
            role="alert"
            className="rounded border border-[var(--color-destructive)]/40 bg-[var(--color-destructive)]/10 px-2.5 py-1.5 text-xs font-medium text-[var(--color-destructive)]"
          >
            {validationMessage ?? targetError}
          </p>
        )}

        {anyRejected && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--color-destructive)]/45 bg-[var(--color-destructive)]/10 px-3 py-2 text-xs text-[var(--color-ink)]"
          >
            <span>
              <strong className="text-[var(--color-destructive)]">
                Unsorted input rejected
              </strong>{' '}
              for sorted-only search algorithm(s).
            </span>
            <button
              type="button"
              onClick={handleSortSharedNow}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary)]"
            >
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sort Shared Array Ascending</span>
            </button>
          </div>
        )}
      </section>

      {/* Shared Legend + Synchronized Transport */}
      <section className="flex flex-col gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs">
        <BarLegend />
        <PlaybackBar
          isPlaying={isPlaying}
          canStepBack={globalStep > 0}
          canStepForward={globalStep < maxStepIndex}
          stepIndex={globalStep}
          totalSteps={totalSteps}
          speedMs={speedMs}
          disabled={targetError !== null}
          onPlayPause={togglePlay}
          onStepBack={stepBack}
          onStepForward={stepForward}
          onReset={reset}
          onScrubStep={(idx) => {
            setIsPlaying(false);
            setGlobalStep(Math.max(0, Math.min(maxStepIndex, idx)));
          }}
          onChangeSpeedMs={setSpeedMs}
        />
      </section>

      {/* Side-by-Side Stages */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <ComparePane
          label="Algorithm A"
          meta={metaA}
          steps={stepsA}
          globalStep={globalStep}
          fallbackArray={sharedArray}
          isRejectedUnsorted={rejectedA}
        />
        <ComparePane
          label="Algorithm B"
          meta={metaB}
          steps={stepsB}
          globalStep={globalStep}
          fallbackArray={sharedArray}
          isRejectedUnsorted={rejectedB}
        />
      </div>
    </div>
  );
}
