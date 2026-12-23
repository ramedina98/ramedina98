import { describe, expect, it } from 'vitest';

import StreakCalculator from '../../src/core/StreakCalculator.js';

describe('StreakCalculator', () => {
  describe('calculate', () => {
    it('should sum every contribution in total', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-10', count: 4 },
        { date: '2025-03-12', count: 0 },
        { date: '2025-03-14', count: 6 }
      ], '2025-03-15');

      expect(streak.total).to.be.equal(10);
    });

    it('should count a streak that ends today as current', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-13', count: 1 },
        { date: '2025-03-14', count: 2 },
        { date: '2025-03-15', count: 3 }
      ], '2025-03-15');

      expect(streak.current).to.be.equal(3);
      expect(streak.currentStart).to.be.equal('2025-03-13');
    });

    it('should count a streak that ends after today as current', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-15', count: 1 },
        { date: '2025-03-16', count: 2 }
      ], '2025-03-15');

      expect(streak.current).to.be.equal(2);
      expect(streak.currentStart).to.be.equal('2025-03-15');
    });

    it('should pick the longest streak among several', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-01-01', count: 1 },
        { date: '2025-01-02', count: 1 },
        { date: '2025-01-04', count: 1 },
        { date: '2025-01-05', count: 1 },
        { date: '2025-01-06', count: 1 },
        { date: '2025-01-07', count: 1 },
        { date: '2025-01-09', count: 1 },
        { date: '2025-01-10', count: 1 },
        { date: '2025-01-11', count: 1 }
      ], '2025-03-15');

      expect(streak.longest).to.be.equal(4);
      expect(streak.longestStart).to.be.equal('2025-01-04');
      expect(streak.longestEnd).to.be.equal('2025-01-07');
    });

    it('should still report the longest streak when the current one is broken', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-12', count: 5 },
        { date: '2025-03-13', count: 5 },
        { date: '2025-03-14', count: 0 },
        { date: '2025-03-15', count: 0 }
      ], '2025-03-15');

      expect(streak.longest).to.be.equal(2);
      expect(streak.longestStart).to.be.equal('2025-03-12');
      expect(streak.longestEnd).to.be.equal('2025-03-13');
    });

    it('should stop the current streak at a gap', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-10', count: 1 },
        { date: '2025-03-11', count: 1 },
        { date: '2025-03-12', count: 0 },
        { date: '2025-03-13', count: 1 },
        { date: '2025-03-14', count: 1 },
        { date: '2025-03-15', count: 1 }
      ], '2025-03-15');

      expect(streak.current).to.be.equal(3);
      expect(streak.currentStart).to.be.equal('2025-03-13');
    });

    it('should count a single day with contributions as a streak of one', () => {
      const streak = StreakCalculator.calculate([{ date: '2025-03-15', count: 9 }], '2025-03-15');

      expect(streak.total).to.be.equal(9);
      expect(streak.current).to.be.equal(1);
      expect(streak.longest).to.be.equal(1);
      expect(streak.longestStart).to.be.equal('2025-03-15');
      expect(streak.longestEnd).to.be.equal('2025-03-15');
    });

    it('should return an empty streak when there are no days', () => {
      const streak = StreakCalculator.calculate([], '2025-03-15');

      expect(streak.total).to.be.equal(0);
      expect(streak.current).to.be.equal(0);
      expect(streak.longest).to.be.equal(0);
      expect(streak.currentStart).to.be.equal(null);
      expect(streak.longestStart).to.be.equal(null);
      expect(streak.longestEnd).to.be.equal(null);
    });

    it('should return an empty streak when every day has zero contributions', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-13', count: 0 },
        { date: '2025-03-14', count: 0 },
        { date: '2025-03-15', count: 0 }
      ], '2025-03-15');

      expect(streak.total).to.be.equal(0);
      expect(streak.current).to.be.equal(0);
      expect(streak.longest).to.be.equal(0);
      expect(streak.currentStart).to.be.equal(null);
      expect(streak.longestStart).to.be.equal(null);
      expect(streak.longestEnd).to.be.equal(null);
    });

    it('should keep the current streak when today is zero and yesterday is not', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-12', count: 1 },
        { date: '2025-03-13', count: 2 },
        { date: '2025-03-14', count: 3 },
        { date: '2025-03-15', count: 0 }
      ], '2025-03-15');

      expect(streak.current).to.be.equal(3);
      expect(streak.currentStart).to.be.equal('2025-03-12');
    });

    it('should keep the current streak alive when today is missing from the days', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-13', count: 2 },
        { date: '2025-03-14', count: 3 }
      ], '2025-03-15');

      expect(streak.current).to.be.equal(2);
      expect(streak.currentStart).to.be.equal('2025-03-13');
    });

    it('should return a current streak of zero when today and yesterday have zero', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-12', count: 5 },
        { date: '2025-03-13', count: 5 },
        { date: '2025-03-14', count: 0 },
        { date: '2025-03-15', count: 0 }
      ], '2025-03-15');

      expect(streak.current).to.be.equal(0);
      expect(streak.currentStart).to.be.equal(null);
    });

    it('should treat missing dates as zero contributions', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-03-10', count: 1 },
        { date: '2025-03-11', count: 1 },
        { date: '2025-03-13', count: 1 },
        { date: '2025-03-14', count: 1 },
        { date: '2025-03-15', count: 1 }
      ], '2025-03-15');

      expect(streak.current).to.be.equal(3);
      expect(streak.longest).to.be.equal(3);
      expect(streak.longestStart).to.be.equal('2025-03-13');
      expect(streak.longestEnd).to.be.equal('2025-03-15');
    });

    it('should give the same result regardless of the input order', () => {
      const sorted = [
        { date: '2025-03-13', count: 1 },
        { date: '2025-03-14', count: 2 },
        { date: '2025-03-15', count: 3 }
      ];
      const shuffled = [sorted[2], sorted[0], sorted[1]];

      expect(StreakCalculator.calculate(shuffled, '2025-03-15'))
        .to.be.deep.equal(StreakCalculator.calculate(sorted, '2025-03-15'));
    });

    it('should continue a streak across the year boundary', () => {
      const streak = StreakCalculator.calculate([
        { date: '2024-12-30', count: 1 },
        { date: '2024-12-31', count: 1 },
        { date: '2025-01-01', count: 1 },
        { date: '2025-01-02', count: 1 }
      ], '2025-01-02');

      expect(streak.current).to.be.equal(4);
      expect(streak.currentStart).to.be.equal('2024-12-30');
      expect(streak.longest).to.be.equal(4);
      expect(streak.longestStart).to.be.equal('2024-12-30');
      expect(streak.longestEnd).to.be.equal('2025-01-02');
    });

    it('should treat the leap day as a regular day between February 28 and March 1', () => {
      const streak = StreakCalculator.calculate([
        { date: '2024-02-28', count: 1 },
        { date: '2024-02-29', count: 1 },
        { date: '2024-03-01', count: 1 }
      ], '2024-03-01');

      expect(streak.current).to.be.equal(3);
      expect(streak.currentStart).to.be.equal('2024-02-28');
    });

    it('should break the streak when the leap day has zero contributions', () => {
      const streak = StreakCalculator.calculate([
        { date: '2024-02-28', count: 1 },
        { date: '2024-02-29', count: 0 },
        { date: '2024-03-01', count: 1 }
      ], '2024-03-01');

      expect(streak.current).to.be.equal(1);
      expect(streak.longest).to.be.equal(1);
    });

    it('should treat February 28 and March 1 as consecutive in a non leap year', () => {
      const streak = StreakCalculator.calculate([
        { date: '2025-02-28', count: 1 },
        { date: '2025-03-01', count: 1 }
      ], '2025-03-01');

      expect(streak.current).to.be.equal(2);
      expect(streak.longest).to.be.equal(2);
    });
  });
});
