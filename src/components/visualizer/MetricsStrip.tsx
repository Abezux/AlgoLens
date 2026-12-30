import type { StepPointers } from '../../types/algorithm';

interface MetricsStripProps {
  comparisons: number;
  swaps: number;
  writes: number;
  pass: number;
  stepIndex: number;
  totalSteps: number;
  showSearchPointers?: boolean;
  pointers?: StepPointers;
  foundIndex?: number | null;
}

/**
 * Dense KPI telemetry bar displaying real-time counters and search pointers
 * using tabular numerals so values never cause horizontal layout shift.
 */
export function MetricsStrip({
  comparisons,
  swaps,
  writes,
  pass,
  stepIndex,
  totalSteps,
  showSearchPointers = false,
  pointers,
  foundIndex,
}: MetricsStripProps) {
  const metrics = [
    { label: 'Comparisons', value: String(comparisons) },
    { label: 'Swaps', value: String(swaps) },
    { label: 'Writes', value: String(writes) },
    { label: 'Pass / Phase', value: String(pass) },
    {
      label: 'Step',
      value: totalSteps > 0 ? `${stepIndex + 1} / ${totalSteps}` : '0 / 0',
    },
  ];

  return (
    <section
      aria-label="Live execution metrics"
      className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
    >
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            {metric.label}
          </div>
          <div className="mt-0.5 font-mono-tech text-base font-bold tabular-nums text-[var(--color-foreground)]">
            {metric.value}
          </div>
        </div>
      ))}

      {showSearchPointers && (
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-muted)] px-3 py-1.5 text-xs sm:col-span-3 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
              Pointers:
            </span>
            <span className="font-mono-tech tabular-nums text-[var(--color-ink)]">
              low = <strong>{pointers?.low ?? '—'}</strong>
            </span>
            <span className="font-mono-tech tabular-nums text-[var(--color-ink)]">
              mid = <strong>{pointers?.mid ?? '—'}</strong>
            </span>
            <span className="font-mono-tech tabular-nums text-[var(--color-ink)]">
              high = <strong>{pointers?.high ?? '—'}</strong>
            </span>
            {pointers?.current !== undefined && (
              <span className="font-mono-tech tabular-nums text-[var(--color-ink)]">
                i = <strong>{pointers.current}</strong>
              </span>
            )}
          </div>

          {foundIndex !== undefined && foundIndex !== null && (
            <span className="rounded bg-[var(--color-card)] px-2 py-0.5 font-mono-tech text-xs font-semibold text-[var(--color-foreground)]">
              {foundIndex >= 0 ? `Result: index ${foundIndex}` : 'Result: -1 (Not Found)'}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
