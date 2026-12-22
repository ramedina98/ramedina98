import DateFormatter from '../lib/formatters/DateFormatter.js';

import type { ContributionDay } from './ContributionDay.js';
import type { Streak } from './Streak.js';

interface Run {
  start: string;
  end: string;
  length: number;
};

class StreakCalculator {
  static calculate(days: ContributionDay[], today: string): Streak {
    const runs = StreakCalculator.buildRuns(StreakCalculator.activeDates(days));
    const longest = StreakCalculator.pickLongest(runs);
    const current = StreakCalculator.pickCurrent(runs, today);

    return {
      total: StreakCalculator.sumContributions(days),
      current: current ? current.length : 0,
      longest: longest ? longest.length : 0,
      longestStart: longest ? longest.start : null,
      longestEnd: longest ? longest.end : null,
      currentStart: current ? current.start : null
    };
  }

  private static sumContributions(days: ContributionDay[]): number {
    return days.reduce((total, day) => total + day.count, 0);
  }

  private static activeDates(days: ContributionDay[]): string[] {
    const dates = days.filter((day) => day.count > 0).map((day) => day.date);

    return [...new Set(dates)].sort();
  }

  private static buildRuns(dates: string[]): Run[] {
    const runs: Run[] = [];

    for (const date of dates) {
      const last = runs.at(-1);

      if (last && StreakCalculator.shift(last.end, 1) === date) {
        last.end = date;
        last.length += 1;
      } else {
        runs.push({ start: date, end: date, length: 1 });
      }
    }

    return runs;
  }

  private static pickLongest(runs: Run[]): Run | null {
    return runs.reduce<Run | null>(
      (best, run) => (best && best.length >= run.length ? best : run),
      null
    );
  }

  private static pickCurrent(runs: Run[], today: string): Run | null {
    const last = runs.at(-1);

    if (last && (last.end === today || last.end === StreakCalculator.shift(today, -1))) {
      return last;
    }

    return null;
  }

  private static shift(date: string, days: number): string {
    const msPerDay = 24 * 60 * 60 * 1000;

    const shifted = new Date(new Date(date).getTime() + days * msPerDay);

    return DateFormatter.toISODate(shifted);
  }
}

export default StreakCalculator;
