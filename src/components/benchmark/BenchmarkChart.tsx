import { useMemo, useState } from 'react';
import { getAlgorithmMeta } from '../../data/algorithmCatalog';
import type { AlgorithmId } from '../../types/algorithm';
import {
  type ComplexityCurveId,
  fitTheoreticalCurve,
} from '../../utils/benchmarkMath';
import type { BenchmarkCellResult } from '../../workers/benchmark.worker';

interface BenchmarkChartProps {
  results: BenchmarkCellResult[];
  algorithms: AlgorithmId[];
  sizes: number[];
  theoreticalCurve: ComplexityCurveId;
  anchorAlgorithmId: AlgorithmId;
  yScale: 'linear' | 'log';
}

interface SeriesVisualStyle {
  stroke: string;
  dashArray?: string;
  shape: 'circle' | 'square' | 'diamond' | 'triangle';
}

const SERIES_STYLES: SeriesVisualStyle[] = [
  { stroke: '#2563EB', dashArray: undefined, shape: 'circle' },
  { stroke: '#D97706', dashArray: '8 3', shape: 'square' },
  { stroke: '#059669', dashArray: '3 3', shape: 'diamond' },
  { stroke: '#E11D48', dashArray: '10 3 2 3', shape: 'triangle' },
  { stroke: '#7C3AED', dashArray: '5 2', shape: 'circle' },
  { stroke: '#0891B2', dashArray: '2 4', shape: 'square' },
];

export function formatTimingMs(ms: number): string {
  if (ms >= 10) return `${ms.toFixed(2)} ms`;
  if (ms >= 1) return `${ms.toFixed(3)} ms`;
  if (ms >= 0.01) return `${ms.toFixed(4)} ms`;
  return `${(ms * 1000).toFixed(2)} µs`;
}

function renderPointShape(
  shape: SeriesVisualStyle['shape'],
  cx: number,
  cy: number,
  fill: string,
) {
  switch (shape) {
    case 'circle':
      return <circle cx={cx} cy={cy} r={4.2} fill={fill} />;
    case 'square':
      return <rect x={cx - 3.6} y={cy - 3.6} width={7.2} height={7.2} fill={fill} />;
    case 'diamond':
      return (
        <polygon
          points={`${cx},${cy - 5} ${cx + 4.5},${cy} ${cx},${cy + 5} ${cx - 4.5},${cy}`}
          fill={fill}
        />
      );
    case 'triangle':
      return (
        <polygon
          points={`${cx},${cy - 5} ${cx + 4.5},${cy + 3.5} ${cx - 4.5},${cy + 3.5}`}
          fill={fill}
        />
      );
  }
}

/**
 * Accessible SVG line chart comparing measured median run times against
 * a least-squares-fitted theoretical Big-O growth curve.
 * Uses distinct colors + stroke dash styles + marker shapes + interactive legend.
 */
export function BenchmarkChart({
  results,
  algorithms,
  sizes,
  theoreticalCurve,
  anchorAlgorithmId,
  yScale,
}: BenchmarkChartProps) {
  const [hiddenAlgorithms, setHiddenAlgorithms] = useState<Set<AlgorithmId>>(
    new Set(),
  );
  const [activePoint, setActivePoint] = useState<{
    label: string;
    size: number;
    valueMs: number;
  } | null>(null);

  const width = 680;
  const height = 340;
  const margin = { top: 24, right: 24, bottom: 48, left: 68 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  const anchorPoints = useMemo(() => {
    return sizes
      .map((size) => {
        const cell = results.find(
          (r) => r.algorithmId === anchorAlgorithmId && r.size === size,
        );
        return cell ? { n: size, medianMs: cell.medianMs } : null;
      })
      .filter((pt): pt is { n: number; medianMs: number } => pt !== null);
  }, [results, sizes, anchorAlgorithmId]);

  const theoreticalSeries = useMemo(
    () => fitTheoreticalCurve(anchorPoints, theoreticalCurve),
    [anchorPoints, theoreticalCurve],
  );

  const visibleAlgorithms = algorithms.filter(
    (id) => !hiddenAlgorithms.has(id),
  );

  const allValues = useMemo(() => {
    const vals: number[] = [];
    for (const r of results) {
      if (visibleAlgorithms.includes(r.algorithmId)) {
        vals.push(r.medianMs);
      }
    }
    for (const pt of theoreticalSeries) {
      vals.push(pt.value);
    }
    return vals;
  }, [results, visibleAlgorithms, theoreticalSeries]);

  const positiveValues = allValues.filter((v) => v > 0);
  const rawMax = Math.max(0.001, ...allValues);
  const rawMinPositive =
    positiveValues.length > 0 ? Math.min(...positiveValues) : 0.0001;

  const minLog = Math.floor(Math.log10(Math.max(1e-6, rawMinPositive)));
  const maxLog = Math.ceil(Math.log10(Math.max(1e-5, rawMax * 1.15)));

  const xForSize = (size: number) => {
    if (sizes.length <= 1) return margin.left + plotW / 2;
    const minN = sizes[0];
    const maxN = sizes[sizes.length - 1];
    if (maxN === minN) return margin.left + plotW / 2;
    return margin.left + ((size - minN) / (maxN - minN)) * plotW;
  };

  const yForMs = (ms: number) => {
    if (yScale === 'log') {
      const clamped = Math.max(Math.pow(10, minLog), ms);
      const logVal = Math.log10(clamped);
      const span = Math.max(1, maxLog - minLog);
      const ratio = (logVal - minLog) / span;
      return margin.top + plotH - ratio * plotH;
    }
    const maxY = rawMax * 1.1;
    const ratio = Math.max(0, Math.min(1, ms / maxY));
    return margin.top + plotH - ratio * plotH;
  };

  const yTicks = useMemo(() => {
    if (yScale === 'log') {
      const ticks: { value: number; y: number }[] = [];
      for (let exp = minLog; exp <= maxLog; exp++) {
        const val = Math.pow(10, exp);
        ticks.push({ value: val, y: yForMs(val) });
      }
      return ticks;
    }

    const maxY = rawMax * 1.1;
    return [0, 0.25, 0.5, 0.75, 1].map((frac) => {
      const value = maxY * frac;
      return { value, y: yForMs(value) };
    });
  }, [yScale, minLog, maxLog, rawMax]);

  const toggleAlgorithm = (id: AlgorithmId) => {
    setHiddenAlgorithms((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Interactive Accessible Legend */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {algorithms.map((algId, idx) => {
          const style = SERIES_STYLES[idx % SERIES_STYLES.length];
          const hidden = hiddenAlgorithms.has(algId);
          const meta = getAlgorithmMeta(algId);
          return (
            <button
              key={algId}
              type="button"
              onClick={() => toggleAlgorithm(algId)}
              aria-pressed={!hidden}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 font-medium transition-opacity duration-150 ${
                hidden
                  ? 'border-[var(--color-border)] bg-[var(--color-muted)] opacity-45'
                  : 'border-[var(--color-border-strong)] bg-[var(--color-background)]'
              }`}
            >
              <svg width="20" height="10" aria-hidden="true">
                <line
                  x1="0"
                  y1="5"
                  x2="20"
                  y2="5"
                  stroke={style.stroke}
                  strokeWidth="2.5"
                  strokeDasharray={style.dashArray}
                />
                {renderPointShape(style.shape, 10, 5, style.stroke)}
              </svg>
              <span className="text-[var(--color-ink)]">{meta.shortName}</span>
            </button>
          );
        })}

        {/* Theoretical Reference Legend Item */}
        {theoreticalSeries.length > 0 && (
          <div className="inline-flex items-center gap-1.5 rounded border border-dashed border-[var(--color-border-strong)] bg-[var(--color-muted)] px-2 py-1">
            <svg width="20" height="10" aria-hidden="true">
              <line
                x1="0"
                y1="5"
                x2="20"
                y2="5"
                stroke="var(--color-muted-foreground)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            </svg>
            <span className="font-mono-tech text-[11px] text-[var(--color-ink)]">
              Theoretical {theoreticalCurve} (fitted to{' '}
              {getAlgorithmMeta(anchorAlgorithmId).shortName})
            </span>
          </div>
        )}
      </div>

      {/* Keyboard / Hover Value Readout */}
      <div
        aria-live="polite"
        className="flex min-h-7 items-center justify-between rounded border border-[var(--color-border)] bg-[var(--color-muted)] px-2.5 py-1 text-xs text-[var(--color-ink)]"
      >
        {activePoint ? (
          <span>
            <strong>{activePoint.label}</strong> &bull; n ={' '}
            <span className="font-mono-tech tabular-nums">
              {activePoint.size}
            </span>{' '}
            &rarr;{' '}
            <span className="font-mono-tech font-semibold tabular-nums">
              {formatTimingMs(activePoint.valueMs)}
            </span>
          </span>
        ) : (
          <span className="text-[var(--color-muted-foreground)]">
            Hover or Tab onto any chart point to inspect exact median run time.
          </span>
        )}
      </div>

      {/* SVG Plot */}
      <div className="w-full overflow-x-auto rounded-md border border-[var(--color-border)] bg-[var(--color-background)] p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Line chart of measured median execution time versus ${theoreticalCurve} theoretical growth curve across sizes ${sizes.join(', ')}`}
          className="h-auto w-full min-w-[460px]"
        >
          {/* Horizontal Gridlines & Y Ticks */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={margin.left}
                y1={tick.y}
                x2={width - margin.right}
                y2={tick.y}
                stroke="var(--color-border)"
                strokeWidth="1"
              />
              <text
                x={margin.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill="var(--color-muted-foreground)"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {formatTimingMs(tick.value)}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line
            x1={margin.left}
            y1={margin.top}
            x2={margin.left}
            y2={margin.top + plotH}
            stroke="var(--color-border-strong)"
            strokeWidth="1.5"
          />
          <line
            x1={margin.left}
            y1={margin.top + plotH}
            x2={width - margin.right}
            y2={margin.top + plotH}
            stroke="var(--color-border-strong)"
            strokeWidth="1.5"
          />

          {/* X Axis Ticks */}
          {sizes.map((size) => {
            const x = xForSize(size);
            return (
              <g key={size}>
                <line
                  x1={x}
                  y1={margin.top + plotH}
                  x2={x}
                  y2={margin.top + plotH + 5}
                  stroke="var(--color-border-strong)"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={margin.top + plotH + 19}
                  textAnchor="middle"
                  fill="var(--color-muted-foreground)"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {size}
                </text>
              </g>
            );
          })}

          <text
            x={margin.left + plotW / 2}
            y={height - 8}
            textAnchor="middle"
            fill="var(--color-ink)"
            fontSize="11"
            fontWeight="600"
          >
            Input Size (n)
          </text>

          {/* Theoretical Reference Curve */}
          {theoreticalSeries.length > 1 && (
            <path
              d={theoreticalSeries
                .map(
                  (pt, idx) =>
                    `${idx === 0 ? 'M' : 'L'} ${xForSize(pt.n).toFixed(1)} ${yForMs(pt.value).toFixed(1)}`,
                )
                .join(' ')}
              fill="none"
              stroke="var(--color-muted-foreground)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          )}

          {/* Measured Algorithm Series */}
          {algorithms.map((algId, seriesIdx) => {
            if (hiddenAlgorithms.has(algId)) return null;
            const style = SERIES_STYLES[seriesIdx % SERIES_STYLES.length];
            const meta = getAlgorithmMeta(algId);
            const seriesPoints = sizes
              .map((size) =>
                results.find(
                  (r) => r.algorithmId === algId && r.size === size,
                ),
              )
              .filter((r): r is BenchmarkCellResult => Boolean(r));

            if (seriesPoints.length === 0) return null;

            const pathData = seriesPoints
              .map(
                (pt, idx) =>
                  `${idx === 0 ? 'M' : 'L'} ${xForSize(pt.size).toFixed(1)} ${yForMs(pt.medianMs).toFixed(1)}`,
              )
              .join(' ');

            return (
              <g key={algId}>
                <path
                  d={pathData}
                  fill="none"
                  stroke={style.stroke}
                  strokeWidth="2.5"
                  strokeDasharray={style.dashArray}
                />
                {seriesPoints.map((pt) => {
                  const cx = xForSize(pt.size);
                  const cy = yForMs(pt.medianMs);
                  const pointInfo = {
                    label: meta.shortName,
                    size: pt.size,
                    valueMs: pt.medianMs,
                  };
                  return (
                    <g
                      key={`${algId}-${pt.size}`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${meta.shortName} at n=${pt.size}: median ${formatTimingMs(pt.medianMs)}`}
                      onMouseEnter={() => setActivePoint(pointInfo)}
                      onFocus={() => setActivePoint(pointInfo)}
                      className="cursor-pointer outline-none"
                    >
                      <circle cx={cx} cy={cy} r={12} fill="transparent" />
                      {renderPointShape(style.shape, cx, cy, style.stroke)}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
