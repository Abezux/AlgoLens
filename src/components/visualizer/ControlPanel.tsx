import { RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import { ALGORITHM_CATALOG } from '../../data/algorithmCatalog';
import type { AlgorithmId, InputPreset } from '../../types/algorithm';

interface ControlPanelProps {
  selectedAlgorithm: AlgorithmId;
  onSelectAlgorithm: (id: AlgorithmId) => void;
  preset: InputPreset;
  onSelectPreset: (preset: Exclude<InputPreset, 'custom'>) => void;
  arraySize: number;
  onChangeArraySize: (size: number) => void;
  customInputText: string;
  onChangeCustomInput: (text: string) => void;
  targetValue: string;
  onChangeTargetValue: (value: string) => void;
  autoSortForSearch: boolean;
  onToggleAutoSortForSearch: (checked: boolean) => void;
  validationMessage: string | null;
  onApplyInput: () => void;
}

const PRESET_OPTIONS: { id: Exclude<InputPreset, 'custom'>; label: string }[] = [
  { id: 'random', label: 'Random' },
  { id: 'sorted', label: 'Sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'nearly-sorted', label: 'Nearly Sorted' },
];

/**
 * Dense configuration toolbar above the Visualizer workspace.
 * Houses algorithm selection, dataset generator presets, custom array input,
 * search target input, and sorted-input policy controls.
 */
export function ControlPanel({
  selectedAlgorithm,
  onSelectAlgorithm,
  preset,
  onSelectPreset,
  arraySize,
  onChangeArraySize,
  customInputText,
  onChangeCustomInput,
  targetValue,
  onChangeTargetValue,
  autoSortForSearch,
  onToggleAutoSortForSearch,
  validationMessage,
  onApplyInput,
}: ControlPanelProps) {
  const sortingAlgos = ALGORITHM_CATALOG.filter((a) => a.category === 'sorting');
  const searchingAlgos = ALGORITHM_CATALOG.filter(
    (a) => a.category === 'searching',
  );
  const currentMeta = ALGORITHM_CATALOG.find((a) => a.id === selectedAlgorithm);
  const isSearching = currentMeta?.category === 'searching';
  const requiresSorted = currentMeta?.requiresSorted ?? false;

  return (
    <section
      aria-label="Algorithm and dataset configuration"
      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs"
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-end">
        {/* Algorithm Selector */}
        <div className="min-w-0 lg:col-span-3">
          <label
            htmlFor="algorithm-select"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Algorithm
          </label>
          <select
            id="algorithm-select"
            value={selectedAlgorithm}
            onChange={(e) => onSelectAlgorithm(e.target.value as AlgorithmId)}
            className="min-h-9 w-full cursor-pointer rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2.5 py-1.5 font-mono-tech text-base font-medium text-[var(--color-ink)] sm:text-sm"
          >
            <optgroup label="Sorting Algorithms">
              {sortingAlgos.map((algo) => (
                <option key={algo.id} value={algo.id}>
                  {algo.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Searching Algorithms">
              {searchingAlgos.map((algo) => (
                <option key={algo.id} value={algo.id}>
                  {algo.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Dataset Presets */}
        <div className="min-w-0 lg:col-span-4">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            Dataset Generator
          </span>
          <div
            role="group"
            aria-label="Dataset generator presets"
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
          >
            {PRESET_OPTIONS.map((opt) => {
              const active = preset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectPreset(opt.id)}
                  aria-pressed={active}
                  className={`min-h-9 cursor-pointer rounded-md border px-2 py-1 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                      : 'border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-ink)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Size Control */}
        <div className="min-w-0 lg:col-span-2">
          <div className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            <label htmlFor="array-size-range">Size</label>
            <span className="font-mono-tech tabular-nums text-[var(--color-ink)]">
              n = {arraySize}
            </span>
          </div>
          <input
            id="array-size-range"
            type="range"
            min={5}
            max={40}
            value={arraySize}
            onChange={(e) => onChangeArraySize(Number(e.target.value))}
            className="h-9 w-full cursor-pointer accent-[var(--color-primary)]"
          />
        </div>

        {/* Custom Array & Target Value */}
        <div className="min-w-0 lg:col-span-3">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="custom-array-input"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
              >
                Custom Array
              </label>
              <input
                id="custom-array-input"
                type="text"
                value={customInputText}
                onChange={(e) => onChangeCustomInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (!e.nativeEvent.isComposing && e.keyCode !== 229) {
                      onApplyInput();
                    }
                  }
                }}
                placeholder="e.g. 42, 17, 8, 91, 25"
                aria-invalid={validationMessage ? true : undefined}
                aria-describedby={
                  validationMessage ? 'input-validation-error' : undefined
                }
                className="min-h-9 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2.5 py-1 font-mono-tech text-base text-[var(--color-ink)] placeholder:text-[var(--color-muted-foreground)] sm:text-xs"
              />
            </div>

            {isSearching && (
              <div className="w-24 shrink-0">
                <label
                  htmlFor="search-target-input"
                  className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]"
                >
                  <Search className="h-3 w-3" aria-hidden="true" />
                  Target
                </label>
                <input
                  id="search-target-input"
                  type="number"
                  value={targetValue}
                  onChange={(e) => onChangeTargetValue(e.target.value)}
                  className="min-h-9 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-background)] px-2 py-1 font-mono-tech text-base text-[var(--color-ink)] sm:text-xs"
                />
              </div>
            )}

            <button
              type="button"
              onClick={onApplyInput}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--color-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--color-on-accent)] transition-opacity duration-150 hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Apply</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sorted-input policy toggle for Binary Search & Sorted Linear Search */}
      {requiresSorted && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2 text-xs">
          <span className="text-[var(--color-muted-foreground)]">
            Precondition: <strong>{currentMeta?.shortName}</strong> requires
            non-decreasing ascending input.
          </span>
          <label className="flex cursor-pointer items-center gap-2 font-medium text-[var(--color-ink)]">
            <input
              type="checkbox"
              checked={autoSortForSearch}
              onChange={(e) => onToggleAutoSortForSearch(e.target.checked)}
              className="h-4 w-4 cursor-pointer accent-[var(--color-primary)]"
            />
            <span>Auto-sort unsorted input (uncheck to reject)</span>
          </label>
        </div>
      )}

      {/* Inline Validation Message Slot */}
      {validationMessage && (
        <p
          id="input-validation-error"
          role="alert"
          className="mt-2 rounded border border-[var(--color-destructive)]/40 bg-[var(--color-destructive)]/10 px-2.5 py-1.5 text-xs font-medium text-[var(--color-destructive)]"
        >
          {validationMessage}
        </p>
      )}
    </section>
  );
}
