import { Check, Code2, Copy } from 'lucide-react';
import { useState } from 'react';

interface CodePanelProps {
  title: string;
  filePath: string;
  cppLines: string[];
  activeLine: number;
}

/**
 * Displays the C++ implementation of the selected algorithm with line numbers
 * and highlights the exact line executing during the current visualization step.
 */
export function CodePanel({
  title,
  filePath,
  cppLines,
  activeLine,
}: CodePanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cppLines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; fail quietly.
    }
  };

  return (
    <section
      aria-label="C++ reference code trace"
      className="flex flex-col rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] shadow-xs"
    >
      <header className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-3 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Code2
              className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <h2 className="truncate text-sm font-semibold text-[var(--color-foreground)]">
              C++ Trace &mdash; {title}
            </h2>
          </div>
          <p className="truncate font-mono-tech text-[11px] text-[var(--color-muted-foreground)]">
            TS engine: {filePath}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy C++ source code"
          className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2 py-1 text-xs font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-border)]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </header>

      <div className="overflow-x-auto bg-[var(--code-bg)] p-2 font-mono-tech text-xs leading-5">
        <ol className="m-0 list-none p-0">
          {cppLines.map((lineText, idx) => {
            const lineNumber = idx + 1;
            const isActive = lineNumber === activeLine;
            return (
              <li
                key={lineNumber}
                aria-current={isActive ? 'step' : undefined}
                className={`flex items-start gap-2 rounded-xs px-2 py-0.5 transition-colors duration-150 ${
                  isActive
                    ? 'border-l-2 border-[var(--code-active-border)] bg-[var(--code-active-bg)] font-medium text-[var(--color-ink)]'
                    : 'border-l-2 border-transparent text-[var(--color-ink)]/85'
                }`}
              >
                <span className="w-6 shrink-0 select-none text-right tabular-nums text-[var(--color-muted-foreground)]">
                  {lineNumber}
                </span>
                <pre className="m-0 whitespace-pre font-mono-tech">
                  {lineText || ' '}
                </pre>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
