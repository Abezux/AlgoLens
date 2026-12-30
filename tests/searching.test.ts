import { describe, expect, it } from 'vitest';
import {
  binarySearch,
  binarySearchSteps,
} from '../src/algorithms/searching/binarySearch';
import {
  linearSearch,
  linearSearchSteps,
} from '../src/algorithms/searching/linearSearch';
import {
  sortedLinearSearch,
  sortedLinearSearchSteps,
} from '../src/algorithms/searching/sortedLinearSearch';
import { getCppCodeLines } from '../src/data/cppCodeData';

describe('Searching algorithms', () => {
  const sortedSample = [-12, -3, 0, 5, 11, 19, 27, 42, 64];

  describe('Linear Search', () => {
    const maxLine = getCppCodeLines('linear').length;

    it('finds targets in unsorted and sorted arrays', () => {
      expect(linearSearch([30, 10, 50, 20], 50)).toBe(2);
      expect(linearSearch(sortedSample, -12)).toBe(0);
      expect(linearSearch(sortedSample, 64)).toBe(sortedSample.length - 1);
      expect(linearSearch(sortedSample, 99)).toBe(-1);
      expect(linearSearch([], 5)).toBe(-1);
    });

    it('yields valid C++ line numbers and accurate step results', () => {
      const hitSteps = linearSearchSteps([30, 10, 50, 20], 10);
      expect(hitSteps[hitSteps.length - 1].foundIndex).toBe(1);
      expect(hitSteps[hitSteps.length - 1].states[1]).toBe('found');

      const missSteps = linearSearchSteps([30, 10, 50], 99);
      expect(missSteps[missSteps.length - 1].foundIndex).toBe(-1);

      for (const s of [...hitSteps, ...missSteps]) {
        expect(s.line).toBeGreaterThanOrEqual(1);
        expect(s.line).toBeLessThanOrEqual(maxLine);
      }
    });
  });

  describe('Sorted Linear Search', () => {
    const maxLine = getCppCodeLines('sorted-linear').length;

    it('finds values and exits early when arr[i] > target', () => {
      expect(sortedLinearSearch(sortedSample, 19)).toBe(5);
      expect(sortedLinearSearch(sortedSample, 6)).toBe(-1);
      expect(sortedLinearSearch([], 10)).toBe(-1);

      const earlyMissSteps = sortedLinearSearchSteps(sortedSample, -1);
      const last = earlyMissSteps[earlyMissSteps.length - 1];
      expect(last.foundIndex).toBe(-1);
      // Stops at index 2 (value 0 > -1) instead of scanning all 9 elements
      expect(last.pass).toBe(3);

      for (const s of earlyMissSteps) {
        expect(s.line).toBeGreaterThanOrEqual(1);
        expect(s.line).toBeLessThanOrEqual(maxLine);
      }
    });

    it('rejects unsorted input by default and supports autoSort', () => {
      expect(() => sortedLinearSearch([8, 2, 5], 5)).toThrow(RangeError);
      expect(sortedLinearSearch([8, 2, 5], 5, { autoSort: true })).toBe(1);

      const rejectSteps = sortedLinearSearchSteps([8, 2, 5], 5);
      expect(rejectSteps).toHaveLength(1);
      expect(rejectSteps[0].foundIndex).toBeNull();
      expect(rejectSteps[0].description).toContain('Rejected');

      const autoSteps = sortedLinearSearchSteps([8, 2, 5], 5, {
        autoSort: true,
      });
      expect(autoSteps[autoSteps.length - 1].foundIndex).toBe(1);
    });
  });

  describe('Binary Search', () => {
    const maxLine = getCppCodeLines('binary').length;

    it('finds head, middle, tail, and handles misses and empty arrays', () => {
      for (let i = 0; i < sortedSample.length; i++) {
        const target = sortedSample[i];
        const idx = binarySearch(sortedSample, target);
        expect(idx).toBe(i);

        const steps = binarySearchSteps(sortedSample, target);
        const last = steps[steps.length - 1];
        expect(last.foundIndex).toBe(i);
        expect(last.states[i]).toBe('found');
        for (const s of steps) {
          expect(s.line).toBeGreaterThanOrEqual(1);
          expect(s.line).toBeLessThanOrEqual(maxLine);
        }
      }

      expect(binarySearch(sortedSample, -100)).toBe(-1);
      expect(binarySearch(sortedSample, 15)).toBe(-1);
      expect(binarySearch(sortedSample, 1000)).toBe(-1);
      expect(binarySearch([], 5)).toBe(-1);
      expect(binarySearch([7], 7)).toBe(0);
      expect(binarySearch([7], 3)).toBe(-1);
    });

    it('finds a valid matching index when duplicates exist', () => {
      const dupes = [2, 5, 5, 5, 9, 12];
      const idx = binarySearch(dupes, 5);
      expect(idx).toBeGreaterThanOrEqual(1);
      expect(dupes[idx]).toBe(5);
    });

    it('rejects unsorted input by default and sorts when autoSort is enabled', () => {
      expect(() => binarySearch([40, 10, 30, 20], 30)).toThrow(RangeError);
      expect(binarySearch([40, 10, 30, 20], 30, { autoSort: true })).toBe(2);

      const rejectSteps = binarySearchSteps([40, 10, 30, 20], 30);
      expect(rejectSteps).toHaveLength(1);
      expect(rejectSteps[0].foundIndex).toBeNull();
      expect(rejectSteps[0].description).toContain('Rejected');

      const autoSteps = binarySearchSteps([40, 10, 30, 20], 30, {
        autoSort: true,
      });
      const last = autoSteps[autoSteps.length - 1];
      expect(last.array).toEqual([10, 20, 30, 40]);
      expect(last.foundIndex).toBe(2);
    });
  });
});
