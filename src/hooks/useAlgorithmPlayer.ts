import { useCallback, useEffect, useState } from 'react';
import type { AlgorithmStep } from '../types/algorithm';

/**
 * Reusable step-playback engine.
 *
 * Think of `steps` as a pre-recorded execution trace:
 * this hook simply maintains a cursor (`stepIndex`), a timer for auto-play,
 * and transport actions (play/pause, step forward, step back, reset, seek).
 */
export function useAlgorithmPlayer(
  steps: AlgorithmStep[],
  initialSpeedMs = 240,
) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(initialSpeedMs);

  const totalSteps = steps.length;
  const maxIndex = Math.max(0, totalSteps - 1);

  // Reset cursor and pause whenever the underlying trace changes
  useEffect(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, [steps]);

  // Advance playback automatically while `isPlaying` is true
  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return;

    if (stepIndex >= maxIndex) {
      setIsPlaying(false);
      return;
    }

    const timerId = window.setTimeout(() => {
      setStepIndex((prev) => {
        const next = Math.min(maxIndex, prev + 1);
        if (next >= maxIndex) {
          setIsPlaying(false);
        }
        return next;
      });
    }, speedMs);

    return () => window.clearTimeout(timerId);
  }, [isPlaying, stepIndex, maxIndex, totalSteps, speedMs]);

  const play = useCallback(() => {
    if (totalSteps <= 1) return;
    // Restart from step 0 if user clicks Play while parked at the final step
    if (stepIndex >= maxIndex) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  }, [totalSteps, stepIndex, maxIndex]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(maxIndex, prev + 1));
  }, [maxIndex]);

  const stepBack = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const seekStep = useCallback(
    (index: number) => {
      setIsPlaying(false);
      const clamped = Math.max(0, Math.min(maxIndex, index));
      setStepIndex(clamped);
    },
    [maxIndex],
  );

  const currentStep: AlgorithmStep | null =
    totalSteps > 0 ? (steps[Math.min(stepIndex, maxIndex)] ?? null) : null;

  return {
    stepIndex: Math.min(stepIndex, maxIndex),
    totalSteps,
    currentStep,
    isPlaying,
    speedMs,
    canStepBack: stepIndex > 0,
    canStepForward: stepIndex < maxIndex,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBack,
    reset,
    seekStep,
    setSpeedMs,
  };
}
