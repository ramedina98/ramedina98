import type { ContributionDay } from '../../core/ContributionDay.js';

import {
  GitHubGraphQLError,
  InvalidContributionDay,
  MissingCreatedAt,
  UnexpectedGitHubResponse,
  UserNotFound
} from './errors/index.js';

type JsonRecord = Record<string, unknown>;

class GitHubResponseParser {
  static parseUser(body: unknown, login: string): JsonRecord {
    const root = GitHubResponseParser.readRecord(body);

    if (root.errors !== undefined) {
      throw new GitHubGraphQLError();
    }

    const data = GitHubResponseParser.readRecord(root.data);

    if (data.user === null) {
      throw new UserNotFound(login);
    }

    return GitHubResponseParser.readRecord(data.user);
  }

  static parseCreatedAt(user: JsonRecord): string {
    if (typeof user.createdAt !== 'string') {
      throw new MissingCreatedAt();
    }

    return user.createdAt;
  }

  static parseDays(user: JsonRecord): ContributionDay[] {
    const collection = GitHubResponseParser.readRecord(user.contributionsCollection);
    const calendar = GitHubResponseParser.readRecord(collection.contributionCalendar);

    return GitHubResponseParser.readArray(calendar.weeks)
      .map((week) => GitHubResponseParser.readRecord(week))
      .flatMap((week) => GitHubResponseParser.readArray(week.contributionDays))
      .map((day) => GitHubResponseParser.readDay(day));
  }

  private static readDay(value: unknown): ContributionDay {
    const day = GitHubResponseParser.readRecord(value);

    if (typeof day.date !== 'string' || typeof day.contributionCount !== 'number') {
      throw new InvalidContributionDay();
    }

    return { date: day.date, count: day.contributionCount };
  }

  private static readRecord(value: unknown): JsonRecord {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      throw new UnexpectedGitHubResponse();
    }

    return { ...value };
  }

  private static readArray(value: unknown): unknown[] {
    if (!Array.isArray(value)) {
      throw new UnexpectedGitHubResponse();
    }

    return value;
  }
}

export default GitHubResponseParser;
export type { JsonRecord };
