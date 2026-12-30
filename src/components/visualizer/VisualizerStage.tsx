import type { BarState, StepPointers } from '../../types/algorithm';
import { BarLegend } from './BarLegend';

interface VisualizerStageProps {
  array: number[];
  states: BarState[];
  pointers?: StepPointers;
  description: string;
  phaseBadge?: string;
  hideLegend?: boolean;
}

const STATE_STYLE_MAP: Record<
  BarState,
  { colorVar: string; patternClass: string; badge: string; label: string }
> = {
  default: {
    colorVar: 'var(--bar-default)',
    patternClass: '',
    badge: '',
    label: 'default',
  },
  comparing: {
    colorVar: 'var(--bar-comparing)',
    patternClass: 'pattern-comparing',
    badge: 'CMP',
    label: 'comparing',
  },
  swapping: {
    colorVar: 'var(--bar-swapping)',
    patternClass: 'pattern-swapping',
    badge: 'SWP',
    label: 'swapping',
  },
  sorted: {
    colorVar: 'var(--bar-sorted)',
    patternClass: 'pattern-sorted',
    badge: 'OK',
    label: 'sorted',
  },
  found: {
    colorVar: 'var(--bar-found)',
    patternClass: 'pattern-found',
    badge: 'HIT',
    label: 'found',
  },
  eliminated: {
    colorVar: 'var(--bar-eliminated)',
    patternClass: 'pattern-eliminated',
    badge: 'OUT',
    label: 'eliminated',
  },
};

/**
 * Normalizes bar heights into [14%, 100%] so zero, negative, or identical
 * values remain clearly visible without division-by-zero bugs.
 */
function computeBarHeightPercent(value: number, values: number[]): number {
  if (values.length === 0) return 0;
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);

  if (maxVal === minVal) {
    return 60;
  }

  if (minVal >= 0 && maxVal > 0) {
    return Math.max(12, Math.round((value / maxVal) * 100));
  }

  return Math.max(
    14,
    Math.round(((value - minVal) / (maxVal - minVal)) * 86 + 14),
  );
}

function getPointerTags(index: number, pointers?: StepPointers): string[] {
  if (!pointers) return [];
  const tags: string[] = [];
  if (pointers.low === index) tags.push('L');
  if (pointers.mid === index) tags.push('M');
  if (pointers.high === index) tags.push('H');
  if (pointers.pivot === index) tags.push('P');
  if (pointers.current === index) tags.push('i');
  return tags;
}

/**
 * Primary array bar chart canvas with accessible state patterns, numeric labels,
 * and pointer indicators.
 */
export function VisualizerStage({
  array,
  states,
  pointers,
  description,
  phaseBadge,
  hideLegend = false,
}: VisualizerStageProps) {
  const showBarText = array.length <= 24;

  return (
    <div className="flex flex-col gap-3">
      {(!hideLegend || phaseBadge) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!hideLegend ? <BarLegend /> : <span />}
          {phaseBadge && (
            <span className="rounded border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/15 px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-[var(--color-ink)]">
              {phaseBadge}
            </span>
          )}
        </div>
      )}

      {/* Step Narration Bar */}
      <div
        aria-live="polite"
        className="flex min-h-8 items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-muted)] px-3 py-1.5 text-xs text-[var(--color-ink)]"
      >
        <span className="font-medium">{description}</span>
        <span className="shrink-0 font-mono-tech text-[11px] tabular-nums text-[var(--color-muted-foreground)]">
          n = {array.length}
        </span>
      </div>

      {/* Bar Chart Area */}
      {array.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-[var(--color-border-strong)] bg-[var(--color-background)] p-4 text-center text-sm text-[var(--color-muted-foreground)]">
          Array is empty. Enter comma-separated numbers or click a generator
          preset above.
        </div>
      ) : (
        <div
          role="img"
          aria-label={`Array visualization with ${array.length} elements`}
          className="flex h-64 items-end gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-2 pt-7 pb-2 sm:h-72 sm:px-3"
        >
          {array.map((value, index) => {
            const state = states[index] ?? 'default';
            const styleMeta = STATE_STYLE_MAP[state];
            const heightPct = computeBarHeightPercent(value, array);
            const pointerTags = getPointerTags(index, pointers);

            return (
              <div
                key={`${index}-${array.length}`}
                title={`index[${index}] = ${value} (${styleMeta.label})`}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                {/* State badge above bar when active */}
                <div className="mb-1 flex min-h-4 items-center justify-center">
                  {styleMeta.badge && showBarText && (
                    <span className="rounded bg-[var(--color-card)] px-1 font-mono-tech text-[9px] font-bold leading-tight text-[var(--color-ink)] ring-1 ring-[var(--color-border-strong)]">
                      {styleMeta.badge}
                    </span>
                  )}
                </div>

                {/* Bar column */}
                <div
                  className={`relative flex w-full items-start justify-center rounded-t-sm transition-all duration-150 ${styleMeta.patternClass}`}
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: styleMeta.colorVar,
                  }}
                >
                  {showBarText && (
                    <span className="mt-1 hidden rounded bg-slate-950/75 px-1 font-mono-tech text-[10px] font-semibold tabular-nums text-white sm:inline-block">
                      {value}
                    </span>
                  )}
                </div>

                {/* Index and Pointer Markers */}
                <div className="mt-1 flex min-h-5 flex-col items-center gap-0.5">
                  {showBarText && (
                    <span className="font-mono-tech text-[10px] tabular-nums text-[var(--color-muted-foreground)]">
                      {index}
                    </span>
                  )}
                  {pointerTags.length > 0 && (
                    <span className="rounded bg-[var(--color-primary)] px-1 font-mono-tech text-[9px] font-bold text-[var(--color-on-primary)]">
                      {pointerTags.join('/')}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
