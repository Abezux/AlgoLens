import { describe, expect, it } from 'vitest';
import { isSortedAscending } from '../src/algorithms/helpers';
import {
  generatePresetArray,
  parseCustomArrayInput,
} from '../src/utils/arrayInput';
import {
  computeMedian,
  fitTheoreticalCurve,
} from '../src/utils/benchmarkMath';

describe('Input validation & benchmark math helpers', () => {
  it('validates custom array inputs including empty, invalid, and oversized inputs', () => {
    expect(parseCustomArrayInput('')).toEqual({ ok: true, values: [] });
    expect(parseCustomArrayInput('   ')).toEqual({ ok: true, values: [] });
    expect(parseCustomArrayInput('10, -5, 3.5 12')).toEqual({
      ok: true,
      values: [10, -5, 3.5, 12],
    });

    const invalid = parseCustomArrayInput('10, abc, 20');
    expect(invalid.ok).toBe(false);

    const infinite = parseCustomArrayInput('10, Infinity');
    expect(infinite.ok).toBe(false);

    const oversized = Array.from({ length: 61 }, (_, i) => i).join(', ');
    expect(parseCustomArrayInput(oversized).ok).toBe(false);
  });

  it('generates valid preset arrays of requested size', () => {
    expect(generatePresetArray('random', 15)).toHaveLength(15);

    const sorted = generatePresetArray('sorted', 10);
    expect(sorted).toHaveLength(10);
    expect(isSortedAscending(sorted)).toBe(true);

    const reversed = generatePresetArray('reversed', 10);
    expect(reversed).toHaveLength(10);
    expect(reversed[0]).toBeGreaterThan(reversed[9]);

    const nearly = generatePresetArray('nearly-sorted', 10);
    expect(nearly).toHaveLength(10);
  });

  it('computes exact medians without mutating inputs and fits theoretical curves', () => {
    const samples = [12, 3, 9, 5, 20];
    expect(computeMedian(samples)).toBe(9);
    expect(samples).toEqual([12, 3, 9, 5, 20]);

    expect(computeMedian([10, 2, 30, 20])).toBe(15);
    expect(computeMedian([])).toBe(0);

    const fitted = fitTheoreticalCurve(
      [
        { n: 100, medianMs: 1 },
        { n: 200, medianMs: 4 },
      ],
      'O(n²)',
    );
    expect(fitted[0].value).toBeCloseTo(1, 6);
    expect(fitted[1].value).toBeCloseTo(4, 6);
  });
});
