import { Activity, Columns2, Gauge, Keyboard } from 'lucide-react';
import type { AppView } from '../../types/algorithm';

interface AppHeaderProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  showShortcuts: boolean;
  onToggleShortcuts: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof Activity }[] = [
  { id: 'visualizer', label: 'Trace', icon: Activity },
  { id: 'benchmark', label: 'Benchmark', icon: Gauge },
  { id: 'compare', label: 'Compare', icon: Columns2 },
];

/**
 * Compact developer-workbench top bar (Light Mode only).
 */
export function AppHeader({
  activeView,
  onChangeView,
  showShortcuts,
  onToggleShortcuts,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-card)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 lg:px-6">
        {/* Primary View Tabs */}
        <nav
          aria-label="Primary sections"
          className="flex flex-1 items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-muted)] p-0.5 sm:flex-initial"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors duration-150 sm:flex-initial ${
                  isActive
                    ? 'bg-[var(--color-card)] text-[var(--color-foreground)] shadow-xs ring-1 ring-[var(--color-border-strong)]'
                    : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Utility Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleShortcuts}
            aria-expanded={showShortcuts}
            aria-controls="keyboard-shortcuts-bar"
            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-muted)]"
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Shortcuts</span>
          </button>
        </div>
      </div>

      {/* Collapsible Keyboard Shortcuts Strip */}
      {showShortcuts && (
        <div
          id="keyboard-shortcuts-bar"
          className="border-t border-[var(--color-border)] bg-[var(--color-muted)] px-3 py-2 sm:px-4 lg:px-6"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--color-ink)]">
            <span className="font-mono-tech font-semibold text-[var(--color-foreground)]">
              Playback Keys:
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-[var(--color-border-strong)] bg-[var(--color-card)] px-1.5 py-0.5 font-mono-tech text-[11px]">
                Space
              </kbd>
              Play / Pause
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-[var(--color-border-strong)] bg-[var(--color-card)] px-1.5 py-0.5 font-mono-tech text-[11px]">
                &larr;
              </kbd>
              <kbd className="rounded border border-[var(--color-border-strong)] bg-[var(--color-card)] px-1.5 py-0.5 font-mono-tech text-[11px]">
                &rarr;
              </kbd>
              Step Back / Forward
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-[var(--color-border-strong)] bg-[var(--color-card)] px-1.5 py-0.5 font-mono-tech text-[11px]">
                R
              </kbd>
              Reset Trace
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
