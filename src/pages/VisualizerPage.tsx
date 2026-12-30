import { ArrowUpDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { isSortedAscending } from '../algorithms/helpers';
import { runAlgorithmSteps } from '../algorithms/runAlgorithmSteps';
import { CodePanel } from '../components/visualizer/CodePanel';
import { ControlPanel } from '../components/visualizer/ControlPanel';
import { MetricsStrip } from '../components/visualizer/MetricsStrip';
import { PlaybackBar } from '../components/visualizer/PlaybackBar';
import { TheoryPanel } from '../components/visualizer/TheoryPanel';
import { VisualizerStage } from '../components/visualizer/VisualizerStage';
import { getAlgorithmMeta } from '../data/algorithmCatalog';
import { getCppCodeLines } from '../data/cppCodeData';
import { getAlgorithmTheory } from '../data/theoryData';
import { useAlgorithmPlayer } from '../hooks/useAlgorithmPlayer';
import type {
  AlgorithmId,
  AlgorithmStep,
  InputPreset,
} from '../types/algorithm';
import {
  generatePresetArray,
  parseCustomArrayInput,
} from '../utils/arrayInput';

/**
 * Primary Visualizer workspace:
 * Top configuration strip -> Telemetry strip + Bar Stage (left) & C++/Theory Inspector (right).
 */
export function VisualizerPage() {
  const [selectedAlgorithm, setSelectedAlgorithm] =
    useState<AlgorithmId>('bubble');
  const [preset, setPreset] = useState<InputPreset>('random');
  const [arraySize, setArraySize] = useState<number>(12);
  const [activeArray, setActiveArray] = useState<number[]>(() =>
    generatePresetArray('random', 12),
  );
  const [customInputText, setCustomInputText] = useState<string>(() =>
    activeArray.join(', '),
  );
  const [targetValue, setTargetValue] = useState<string>('54');
  const [autoSortForSearch, setAutoSortForSearch] = useState<boolean>(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );

  const meta = getAlgorithmMeta(selectedAlgorithm);
  const isSearching = meta.category === 'searching';
  const showPointersStrip =
    isSearching || selectedAlgorithm === 'binary-insertion';

  const parsedTarget = useMemo(() => {
    const trimmed = targetValue.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : null;
  }, [targetValue]);

  const targetError =
    isSearching && parsedTarget === null
      ? 'Enter a valid finite number for the search target.'
      : null;

  const isInputSorted = useMemo(
    () => isSortedAscending(activeArray),
    [activeArray],
  );
  const rejectedUnsorted =
    meta.requiresSorted && !isInputSorted && !autoSortForSearch;

  const cppLines = useMemo(
    () => getCppCodeLines(selectedAlgorithm),
    [selectedAlgorithm],
  );
  const theory = useMemo(
    () => getAlgorithmTheory(selectedAlgorithm),
    [selectedAlgorithm],
  );

  const generatedSteps: AlgorithmStep[] = useMemo(() => {
    if (isSearching && parsedTarget === null) {
      return [];
    }
    return runAlgorithmSteps(selectedAlgorithm, activeArray, {
      target: parsedTarget ?? 0,
      autoSortForSearch,
    });
  }, [
    selectedAlgorithm,
    activeArray,
    isSearching,
    parsedTarget,
    autoSortForSearch,
  ]);

  const player = useAlgorithmPlayer(generatedSteps, 240);

  // Keyboard shortcuts: Space (Play/Pause), Left/Right arrows (Step), R (Reset)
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

      if (rejectedUnsorted || targetError !== null) return;

      if (event.code === 'Space') {
        if (tag === 'BUTTON') return;
        event.preventDefault();
        player.togglePlay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        player.stepForward();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        player.stepBack();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        player.reset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rejectedUnsorted, targetError, player]);

  const handleSelectPreset = (nextPreset: Exclude<InputPreset, 'custom'>) => {
    const nextArray = generatePresetArray(nextPreset, arraySize);
    setPreset(nextPreset);
    setActiveArray(nextArray);
    setCustomInputText(nextArray.join(', '));
    setValidationMessage(null);
  };

  const handleChangeArraySize = (nextSize: number) => {
    setArraySize(nextSize);
    const activePreset: Exclude<InputPreset, 'custom'> =
      preset === 'custom' ? 'random' : preset;
    const nextArray = generatePresetArray(activePreset, nextSize);
    setPreset(activePreset);
    setActiveArray(nextArray);
    setCustomInputText(nextArray.join(', '));
    setValidationMessage(null);
  };

  const handleApplyCustomInput = () => {
    const parsed = parseCustomArrayInput(customInputText);
    if (!parsed.ok) {
      setValidationMessage(parsed.error);
      return;
    }

    setValidationMessage(null);
    setPreset('custom');
    setActiveArray(parsed.values);
    if (parsed.values.length >= 5 && parsed.values.length <= 40) {
      setArraySize(parsed.values.length);
    }
  };

  const handleSortActiveArrayNow = () => {
    const sorted = [...activeArray].sort((a, b) => a - b);
    setActiveArray(sorted);
    setCustomInputText(sorted.join(', '));
    setPreset('sorted');
    setValidationMessage(null);
  };

  const displayedArray = player.currentStep?.array ?? activeArray;
  const displayedStates =
    player.currentStep?.states ??
    activeArray.map(() => 'default' as const);
  const displayedDescription =
    player.currentStep?.description ??
    'Enter a valid input and target to run the visualization.';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-base font-semibold text-[var(--color-foreground)]">
          Execution Trace &mdash; {meta.name}
        </h1>
        <span className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2 py-0.5 font-mono-tech text-xs font-medium capitalize text-[var(--color-muted-foreground)]">
          {meta.category} &bull; {meta.functionName}()
        </span>
      </div>

      <ControlPanel
        selectedAlgorithm={selectedAlgorithm}
        onSelectAlgorithm={(id) => {
          setSelectedAlgorithm(id);
          setValidationMessage(null);
        }}
        preset={preset}
        onSelectPreset={handleSelectPreset}
        arraySize={arraySize}
        onChangeArraySize={handleChangeArraySize}
        customInputText={customInputText}
        onChangeCustomInput={(text) => {
          setCustomInputText(text);
          if (validationMessage) {
            const recheck = parseCustomArrayInput(text);
            if (recheck.ok) setValidationMessage(null);
          }
        }}
        targetValue={targetValue}
        onChangeTargetValue={setTargetValue}
        autoSortForSearch={autoSortForSearch}
        onToggleAutoSortForSearch={setAutoSortForSearch}
        validationMessage={validationMessage ?? targetError}
        onApplyInput={handleApplyCustomInput}
      />

      {/* Explicit Unsorted Input Rejection Banner with 1-click Sort Action */}
      {rejectedUnsorted && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-destructive)]/45 bg-[var(--color-destructive)]/10 px-3 py-2 text-xs text-[var(--color-ink)]"
        >
          <span>
            <strong className="text-[var(--color-destructive)]">
              Unsorted array rejected:
            </strong>{' '}
            {meta.name} requires elements in non-decreasing ascending order.
          </span>
          <button
            type="button"
            onClick={handleSortActiveArrayNow}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary)] transition-opacity duration-150 hover:opacity-90"
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sort Array Ascending</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        {/* Left/Primary Stage Column */}
        <div className="flex min-w-0 flex-col gap-3 xl:col-span-7">
          <MetricsStrip
            comparisons={player.currentStep?.comparisons ?? 0}
            swaps={player.currentStep?.swaps ?? 0}
            writes={player.currentStep?.writes ?? 0}
            pass={player.currentStep?.pass ?? 0}
            stepIndex={player.stepIndex}
            totalSteps={player.totalSteps}
            showSearchPointers={showPointersStrip}
            pointers={player.currentStep?.pointers}
            foundIndex={player.currentStep?.foundIndex}
          />

          <section
            aria-label="Visualization stage"
            className="flex flex-col gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs"
          >
            <VisualizerStage
              array={displayedArray}
              states={displayedStates}
              pointers={player.currentStep?.pointers}
              phaseBadge={
                rejectedUnsorted ? 'Unsorted Input Rejected' : undefined
              }
              description={displayedDescription}
            />

            <PlaybackBar
              isPlaying={player.isPlaying}
              canStepBack={player.canStepBack}
              canStepForward={player.canStepForward}
              stepIndex={player.stepIndex}
              totalSteps={player.totalSteps}
              speedMs={player.speedMs}
              disabled={rejectedUnsorted || targetError !== null}
              onPlayPause={player.togglePlay}
              onStepBack={player.stepBack}
              onStepForward={player.stepForward}
              onReset={player.reset}
              onScrubStep={player.seekStep}
              onChangeSpeedMs={player.setSpeedMs}
            />
          </section>
        </div>

        {/* Right/Inspector Column: C++ Trace + Theory */}
        <div className="flex min-w-0 flex-col gap-3 xl:col-span-5">
          <CodePanel
            title={meta.name}
            filePath={meta.filePath}
            cppLines={cppLines}
            activeLine={player.currentStep?.line ?? 0}
          />

          <TheoryPanel algorithmName={meta.name} theory={theory} />
        </div>
      </div>
    </div>
  );
}
