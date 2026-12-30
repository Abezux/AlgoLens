import type { BarState } from '../../types/algorithm';

interface LegendItem {
  state: BarState;
  label: string;
  symbol: string;
  swatchColor: string;
  patternClass: string;
}

const LEGEND_ITEMS: LegendItem[] = [
  {
    state: 'default',
    label: 'Unsorted / Active',
    symbol: '·',
    swatchColor: 'var(--bar-default)',
    patternClass: '',
  },
  {
    state: 'comparing',
    label: 'Comparing',
    symbol: 'CMP',
    swatchColor: 'var(--bar-comparing)',
    patternClass: 'pattern-comparing',
  },
  {
    state: 'swapping',
    label: 'Swapping / Write',
    symbol: 'SWP',
    swatchColor: 'var(--bar-swapping)',
    patternClass: 'pattern-swapping',
  },
  {
    state: 'sorted',
    label: 'Sorted',
    symbol: 'OK',
    swatchColor: 'var(--bar-sorted)',
    patternClass: 'pattern-sorted',
  },
  {
    state: 'found',
    label: 'Found Target',
    symbol: 'HIT',
    swatchColor: 'var(--bar-found)',
    patternClass: 'pattern-found',
  },
  {
    state: 'eliminated',
    label: 'Eliminated',
    symbol: 'OUT',
    swatchColor: 'var(--bar-eliminated)',
    patternClass: 'pattern-eliminated',
  },
];

/**
 * Accessible bar state legend using color + surface texture + short code badge
 * so state distinctions never depend on color alone.
 */
export function BarLegend() {
  return (
    <div
      role="region"
      aria-label="Bar state legend"
      className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-[var(--color-border)] pb-2 text-xs"
    >
      {LEGEND_ITEMS.map((item) => (
        <div key={item.state} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`inline-block h-3.5 w-3.5 shrink-0 rounded-xs ${item.patternClass}`}
            style={{ backgroundColor: item.swatchColor }}
          />
          <span className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-1 font-mono-tech text-[10px] font-semibold text-[var(--color-ink)]">
            {item.symbol}
          </span>
          <span className="text-[var(--color-muted-foreground)]">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
