import type { ContributionDay } from '../../src/core/ContributionDay.js';

interface GraphQLBodyOptions {
  createdAt: string;
  days?: ContributionDay[];
}

class GitHubResponseBuilder {
  graphQLBody({ createdAt, days = [] }: GraphQLBodyOptions) {
    return {
      data: {
        user: {
          createdAt,
          contributionsCollection: {
            contributionCalendar: {
              weeks: days.map((day) => ({
                contributionDays: [{ date: day.date, contributionCount: day.count }]
              }))
            }
          }
        }
      }
    };
  }

  textResponse(body: string): Response {
    return new Response(body, { status: 200, headers: { 'content-type': 'text/plain' } });
  }

  jsonResponse(body: unknown, status = 200): Response {
    return new Response(
      JSON.stringify(body),
      { status, headers: { 'content-type': 'application/json' } }
    );
  }
}

export default GitHubResponseBuilder;
export type { GraphQLBodyOptions };
