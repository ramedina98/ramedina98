import type { ContributionDay } from '../../core/ContributionDay.js';

interface ContributionsResult {
  createdAt: string;
  days: ContributionDay[];
}

interface ContributionsProvider {
  fetch(login: string, now: Date): Promise<ContributionsResult>;
}

export type { ContributionsProvider, ContributionsResult };
