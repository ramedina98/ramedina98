import type { ContributionDay } from '../../core/ContributionDay.js';

import GitHubGraphQLClient from './GitHubGraphQLClient.js';
import GitHubResponseParser from './GitHubResponseParser.js';

import type {
  ContributionsProvider,
  ContributionsResult
} from '../../core/services/ContributionsProvider.js';

interface TimeWindow {
  from: Date;
  to: Date;
};

const CREATED_AT_QUERY = 'query($login: String!) { '
    + 'user(login: $login) { createdAt } }';

const CALENDAR_QUERY = 'query($login: String!, $from: DateTime!, '
    + '$to: DateTime!) { user(login: $login) { createdAt '
    + 'contributionsCollection(from: $from, to: $to) { contributionCalendar { '
    + 'weeks { contributionDays { date contributionCount } } } } } }';

class GitHubContributionsProvider implements ContributionsProvider {
  private client: GitHubGraphQLClient;

  constructor(endpoint: string, token: string) {
    this.client = new GitHubGraphQLClient(endpoint, token);
  }

  async fetch(login: string, now: Date): Promise<ContributionsResult> {
    const days: ContributionDay[] = [];

    const createdAt = await this.fetchCreatedAt(login);

    const windows = this.buildWindows(new Date(createdAt), now);

    for (const window of windows) {
      days.push(...await this.fetchWindow(login, window));
    }

    return { createdAt, days: this.mergeDays(days) };
  }

  private async fetchCreatedAt(login: string): Promise<string> {
    const body = await this.client.request(CREATED_AT_QUERY, { login });

    return GitHubResponseParser.parseCreatedAt(GitHubResponseParser.parseUser(body, login));
  }

  private async fetchWindow(login: string, window: TimeWindow): Promise<ContributionDay[]> {
    const body = await this.client.request(CALENDAR_QUERY, {
      login,
      from: window.from.toISOString(),
      to: window.to.toISOString()
    });

    return GitHubResponseParser.parseDays(GitHubResponseParser.parseUser(body, login));
  }

  private buildWindows(start: Date, end: Date): TimeWindow[] {
    const windows: TimeWindow[] = [];

    let from = this.startOfDay(start);

    while (from < end) {
      const next = this.addYear(from);

      const to = next < end ? new Date(next.getTime() - 1) : end;

      windows.push({ from, to });

      from = next;
    }

    return windows;
  }

  private startOfDay(date: Date): Date {
    const start = new Date(date);

    start.setUTCHours(0, 0, 0, 0);

    return start;
  }

  private addYear(date: Date): Date {
    const next = new Date(date);

    next.setUTCFullYear(next.getUTCFullYear() + 1);

    return next;
  }

  private mergeDays(days: ContributionDay[]): ContributionDay[] {
    const byDate = new Map<string, ContributionDay>();

    for (const day of days) {
      byDate.set(day.date, day);
    }

    return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  }
}

export default GitHubContributionsProvider;
