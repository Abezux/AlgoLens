import type { InputPreset } from '../types/algorithm';

export const MIN_ARRAY_SIZE = 5;
export const MAX_ARRAY_SIZE = 40;
export const MAX_CUSTOM_ARRAY_SIZE = 60;

/**
 * Generates an array of `size` integers in [8..99] matching the requested preset.
 */
export function generatePresetArray(
  preset: Exclude<InputPreset, 'custom'>,
  size: number,
): number[] {
  const clampedSize = Math.max(1, Math.min(MAX_CUSTOM_ARRAY_SIZE, size));

  if (preset === 'random') {
    return Array.from(
      { length: clampedSize },
      () => Math.floor(Math.random() * 92) + 8,
    );
  }

  // Build evenly spaced ascending values in [10..98] for sorted/reversed/nearly-sorted
  const ascending = Array.from({ length: clampedSize }, (_, idx) =>
    Math.round(10 + ((idx + 1) / clampedSize) * 86),
  );

  if (preset === 'sorted') {
    return ascending;
  }

  if (preset === 'reversed') {
    return [...ascending].reverse();
  }

  // 'nearly-sorted': start sorted and perform ~15% adjacent swaps (minimum 1 if size >= 2)
  const nearly = [...ascending];
  if (clampedSize >= 2) {
    const swapCount = Math.max(1, Math.floor(clampedSize * 0.15));
    for (let s = 0; s < swapCount; s++) {
      const idx = Math.floor(Math.random() * (clampedSize - 1));
      const tmp = nearly[idx];
      nearly[idx] = nearly[idx + 1];
      nearly[idx + 1] = tmp;
    }
  }
  return nearly;
}

export type ParseArrayResult =
  | { ok: true; values: number[] }
  | { ok: false; error: string };

/**
 * Parses comma- or whitespace-separated numbers safely.
 * Returns `{ ok: true, values: [] }` for empty input so the UI can handle empty arrays cleanly,
 * and returns a descriptive error if any token is non-numeric or exceeds the visualization cap.
 */
export function parseCustomArrayInput(rawText: string): ParseArrayResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: true, values: [] };
  }

  const tokens = trimmed.split(/[\s,]+/).filter(Boolean);
  if (tokens.length > MAX_CUSTOM_ARRAY_SIZE) {
    return {
      ok: false,
      error: `Too many values (${tokens.length}). Visualization supports up to ${MAX_CUSTOM_ARRAY_SIZE} items; use Benchmark for larger n.`,
    };
  }

  const values: number[] = [];
  for (const token of tokens) {
    const num = Number(token);
    if (!Number.isFinite(num)) {
      return {
        ok: false,
        error: `Invalid number "${token}". Enter finite numbers separated by commas or spaces (e.g. 42, 17, 8).`,
      };
    }
    values.push(num);
  }

  return { ok: true, values };
}
