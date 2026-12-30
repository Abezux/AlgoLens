import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';

interface PlaybackBarProps {
  isPlaying: boolean;
  canStepBack: boolean;
  canStepForward: boolean;
  stepIndex: number;
  totalSteps: number;
  speedMs: number;
  disabled?: boolean;
  onPlayPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onScrubStep: (index: number) => void;
  onChangeSpeedMs: (ms: number) => void;
}

/**
 * Playback transport strip anchored beneath the visualization stage.
 * Supports keyboard shortcuts (Space, Left/Right Arrows, R) and explicit button clicks.
 */
export function PlaybackBar({
  isPlaying,
  canStepBack,
  canStepForward,
  stepIndex,
  totalSteps,
  speedMs,
  disabled = false,
  onPlayPause,
  onStepBack,
  onStepForward,
  onReset,
  onScrubStep,
  onChangeSpeedMs,
}: PlaybackBarProps) {
  return (
    <div
      role="region"
      aria-label="Playback controls"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3"
    >
      {/* Transport Buttons */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onReset}
          disabled={disabled || stepIndex === 0}
          aria-label="Reset playback to start"
          className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-muted)] px-2.5 text-xs font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-border)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span className="ml-1.5 hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={onStepBack}
          disabled={disabled || !canStepBack}
          aria-label="Step back"
          className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-card)] px-2.5 text-xs font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-muted)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <SkipBack className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onPlayPause}
          disabled={disabled || totalSteps <= 1}
          aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
          className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--color-primary)] px-3.5 text-xs font-semibold text-[var(--color-on-primary)] transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Play</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onStepForward}
          disabled={disabled || !canStepForward}
          aria-label="Step forward"
          className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-card)] px-2.5 text-xs font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-muted)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Step Scrubber */}
      <div className="flex min-w-[160px] flex-1 items-center gap-2">
        <label
          htmlFor="step-scrubber"
          className="shrink-0 text-xs font-medium text-[var(--color-muted-foreground)]"
        >
          Trace
        </label>
        <input
          id="step-scrubber"
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={totalSteps > 0 ? stepIndex : 0}
          disabled={disabled || totalSteps <= 1}
          onChange={(e) => onScrubStep(Number(e.target.value))}
          className="h-8 w-full cursor-pointer accent-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-45"
        />
      </div>

      {/* Speed Slider */}
      <div className="flex items-center gap-2">
        <label
          htmlFor="speed-slider"
          className="text-xs font-medium text-[var(--color-muted-foreground)]"
        >
          Delay
        </label>
        <input
          id="speed-slider"
          type="range"
          min={30}
          max={900}
          step={30}
          value={speedMs}
          onChange={(e) => onChangeSpeedMs(Number(e.target.value))}
          className="h-8 w-24 cursor-pointer accent-[var(--color-accent)] sm:w-28"
        />
        <span className="w-14 text-right font-mono-tech text-xs tabular-nums text-[var(--color-ink)]">
          {speedMs}ms
        </span>
      </div>
    </div>
  );
}
