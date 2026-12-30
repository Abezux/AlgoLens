import { BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import type { AlgorithmTheory } from '../../types/algorithm';

interface TheoryPanelProps {
  algorithmName: string;
  theory: AlgorithmTheory;
}

/**
 * Compact complexity & trade-off card: Big-O bounds, memory traits,
 * practical use guidance, and pros/cons.
 */
export function TheoryPanel({ algorithmName, theory }: TheoryPanelProps) {
  const stableLabel =
    theory.stable === null ? 'N/A' : theory.stable ? 'Yes' : 'No';

  return (
    <section
      aria-label="Algorithm theory and complexity"
      className="flex flex-col gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-3 shadow-xs"
    >
      <header className="flex items-center gap-1.5 border-b border-[var(--color-border)] pb-2">
        <BookOpen
          className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
          aria-hidden="true"
        />
        <h2 className="font-semibold text-sm text-[var(--color-foreground)]">
          Complexity &amp; Trade-offs &mdash; {algorithmName}
        </h2>
      </header>

      {/* Big-O & Memory Matrix */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            Best Time
          </div>
          <div className="font-mono-tech text-xs font-bold text-[var(--color-ink)]">
            {theory.bestTime}
          </div>
        </div>
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            Average Time
          </div>
          <div className="font-mono-tech text-xs font-bold text-[var(--color-ink)]">
            {theory.averageTime}
          </div>
        </div>
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            Worst Time
          </div>
          <div className="font-mono-tech text-xs font-bold text-[var(--color-ink)]">
            {theory.worstTime}
          </div>
        </div>
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            Space
          </div>
          <div className="font-mono-tech text-xs font-bold text-[var(--color-ink)]">
            {theory.spaceComplexity}
          </div>
        </div>
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            Stable
          </div>
          <div className="font-mono-tech text-xs font-bold text-[var(--color-ink)]">
            {stableLabel}
          </div>
        </div>
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
            In-Place
          </div>
          <div className="font-mono-tech text-xs font-bold text-[var(--color-ink)]">
            {theory.inPlace ? 'Yes' : 'No'}
          </div>
        </div>
      </div>

      {/* When to Use */}
      <div className="text-xs leading-relaxed text-[var(--color-ink)]">
        <span className="font-semibold text-[var(--color-foreground)]">
          When to use:{' '}
        </span>
        {theory.whenToUse}
      </div>

      {/* Pros and Cons */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-background)] p-2">
          <div className="mb-1 flex items-center gap-1 text-xs font-semibold text-[var(--bar-sorted)]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Pros
          </div>
          <ul className="space-y-1 text-xs text-[var(--color-muted-foreground)]">
            {theory.pros.map((pro) => (
              <li key={pro}>&bull; {pro}</li>
            ))}
          </ul>
        </div>
        <div className="rounded border border-[var(--color-border)] bg-[var(--color-background)] p-2">
          <div className="mb-1 flex items-center gap-1 text-xs font-semibold text-[var(--color-destructive)]">
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Cons
          </div>
          <ul className="space-y-1 text-xs text-[var(--color-muted-foreground)]">
            {theory.cons.map((con) => (
              <li key={con}>&bull; {con}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
