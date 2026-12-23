import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';

// eslint-disable-next-line max-len
import GitHubContributionsProvider from '../../../src/services/contributions/GitHubContributionsProvider.js';
import GitHubRequestReader from '../../support/GitHubRequestReader.js';
import GitHubResponseBuilder from '../../support/GitHubResponseBuilder.js';

import {
  CouldNotReachGitHub,
  GitHubGraphQLError,
  GitHubRespondedWithError,
  InvalidContributionDay,
  InvalidGitHubJSON,
  MissingCreatedAt,
  UnexpectedGitHubResponse,
  UserNotFound
} from '../../../src/services/contributions/errors/index.js';

describe('GitHubContributionsProvider', () => {
  let builder: GitHubResponseBuilder;
  let provider: GitHubContributionsProvider;
  let reader: GitHubRequestReader;
  let spy: MockInstance<typeof fetch>;

  beforeEach(() => {
    builder = new GitHubResponseBuilder();
    provider = new GitHubContributionsProvider('https://api.github.com/graphql', 'secret-token');
    reader = new GitHubRequestReader();

    spy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
        createdAt: '2022-08-10T12:00:00Z'
      })))
      .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
        createdAt: '2022-08-10T12:00:00Z',
        days: [
          { date: '2022-08-10', count: 1 },
          { date: '2022-12-31', count: 2 }
        ]
      })))
      .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
        createdAt: '2022-08-10T12:00:00Z',
        days: [
          { date: '2023-08-10', count: 4 },
          { date: '2024-02-29', count: 6 }
        ]
      })))
      .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
        createdAt: '2022-08-10T12:00:00Z',
        days: [
          { date: '2025-03-15', count: 9 }
        ]
      })));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetch', () => {
    it('should return the createdAt of the user', async () => {
      const result = await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(result.createdAt).to.be.equal('2022-08-10T12:00:00Z');
    });

    it('should return the days of every window', async () => {
      const result = await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(result.days).to.be.deep.equal([
        { date: '2022-08-10', count: 1 },
        { date: '2022-12-31', count: 2 },
        { date: '2023-08-10', count: 4 },
        { date: '2024-02-29', count: 6 },
        { date: '2025-03-15', count: 9 }
      ]);
    });

    it('should do one request for the createdAt and one per year window', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(spy).toHaveBeenCalledTimes(4);
    });

    it('should ask for the createdAt of the user without a window', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[0]).variables).to.be.deep.equal({
        login: 'ramedina98'
      });
    });

    it('should ask for the first window from the start of the createdAt day', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[1]).variables).to.be.deep.equal({
        login: 'ramedina98',
        from: '2022-08-10T00:00:00.000Z',
        to: '2023-08-09T23:59:59.999Z'
      });
    });

    it('should ask for the next window starting the day after the previous one', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[2]).variables).to.be.deep.equal({
        login: 'ramedina98',
        from: '2023-08-10T00:00:00.000Z',
        to: '2024-08-09T23:59:59.999Z'
      });
    });

    it('should ask for the last window ending at now', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[3]).variables).to.be.deep.equal({
        login: 'ramedina98',
        from: '2024-08-10T00:00:00.000Z',
        to: '2025-03-15T10:00:00.000Z'
      });
    });

    it('should send the requests to the GitHub GraphQL endpoint', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[0]).url).to.be.equal('https://api.github.com/graphql');
    });

    it('should send the requests with POST', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[0]).method).to.be.equal('POST');
    });

    it('should send the token as a bearer Authorization header', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[0]).headers.get('authorization'))
        .to.be.equal('bearer secret-token');
    });

    it('should query the createdAt and the contribution calendar', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      const { query } = reader.read(spy.mock.calls[1]);

      expect(query).to.include('createdAt');
      expect(query).to.include('contributionCalendar');
      expect(query).to.include('contributionCount');
    });

    it('should not query restrictedContributionsCount to avoid double counting', async () => {
      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(reader.read(spy.mock.calls[1]).query)
        .not.to.include('restrictedContributionsCount');
    });

    it('should do a single window when the account is younger than a year', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z',
          days: [{ date: '2025-03-15', count: 2 }]
        })));

      await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(spy).toHaveBeenCalledTimes(2);
      expect(reader.read(spy.mock.calls[1]).variables).to.be.deep.equal({
        login: 'ramedina98',
        from: '2025-03-01T00:00:00.000Z',
        to: '2025-03-15T10:00:00.000Z'
      });
    });

    it('should end a window starting on a leap day within one year', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2024-02-29T15:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2024-02-29T15:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2024-02-29T15:00:00Z'
        })));

      await provider.fetch('ramedina98', new Date('2025-06-01T10:00:00Z'));

      expect(reader.read(spy.mock.calls[1]).variables).to.be.deep.equal({
        login: 'ramedina98',
        from: '2024-02-29T00:00:00.000Z',
        to: '2025-02-28T23:59:59.999Z'
      });
      expect(reader.read(spy.mock.calls[2]).variables).to.be.deep.equal({
        login: 'ramedina98',
        from: '2025-03-01T00:00:00.000Z',
        to: '2025-06-01T10:00:00.000Z'
      });
    });

    it('should return no days when the user has no contributions', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z'
        })));

      const result = await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(result.days).to.be.deep.equal([]);
    });

    it('should keep only once a day returned by two windows', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2023-08-10T12:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2023-08-10T12:00:00Z',
          days: [{ date: '2024-08-10', count: 3 }]
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2023-08-10T12:00:00Z',
          days: [{ date: '2024-08-10', count: 3 }]
        })));

      const result = await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(result.days).to.be.deep.equal([{ date: '2024-08-10', count: 3 }]);
    });

    it('should sort the days ascending when GitHub returns them unsorted', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z',
          days: [
            { date: '2025-03-14', count: 2 },
            { date: '2025-03-02', count: 1 }
          ]
        })));

      const result = await provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'));

      expect(result.days).to.be.deep.equal([
        { date: '2025-03-02', count: 1 },
        { date: '2025-03-14', count: 2 }
      ]);
    });

    it('should throw GitHubRespondedWithError when the status is not 2xx', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse({ message: 'Bad credentials' }, 401));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(GitHubRespondedWithError);
    });

    it('should throw GitHubGraphQLError when the response has GraphQL errors', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse({ errors: [{ message: 'Something failed' }] }));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(GitHubGraphQLError);
    });

    it('should throw CouldNotReachGitHub when the network request fails', async () => {
      spy
        .mockReset()
        .mockRejectedValueOnce(new TypeError('fetch failed'));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(CouldNotReachGitHub);
    });

    it('should throw GitHubRespondedWithError when a later window fails', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2022-08-10T12:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2022-08-10T12:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse({ message: 'Server error' }, 500));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(GitHubRespondedWithError);
    });

    it('should throw UserNotFound when the user is null', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse({ data: { user: null } }));

      await expect(
        provider.fetch('ghost-user', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(UserNotFound);
    });

    it('should throw InvalidGitHubJSON when the body is not JSON', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.textResponse('<html>Service unavailable</html>'));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(InvalidGitHubJSON);
    });

    it('should throw MissingCreatedAt when the user has no createdAt', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse({ data: { user: {} } }));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(MissingCreatedAt);
    });

    it('should throw InvalidContributionDay when the count is not a number', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse({
          data: {
            user: {
              createdAt: '2025-03-01T00:00:00Z',
              contributionsCollection: {
                contributionCalendar: {
                  weeks: [{ contributionDays: [{ date: '2025-03-15', contributionCount: '2' }] }]
                }
              }
            }
          }
        }));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(InvalidContributionDay);
    });

    it('should throw InvalidContributionDay when the date is not a string', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse({
          data: {
            user: {
              createdAt: '2025-03-01T00:00:00Z',
              contributionsCollection: {
                contributionCalendar: {
                  weeks: [{ contributionDays: [{ date: 20250315, contributionCount: 2 }] }]
                }
              }
            }
          }
        }));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(InvalidContributionDay);
    });

    it('should throw UnexpectedGitHubResponse when the response has no data', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse({}));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(UnexpectedGitHubResponse);
    });

    it('should throw UnexpectedGitHubResponse when the data is null', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse({ data: null }));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(UnexpectedGitHubResponse);
    });

    it('should throw UnexpectedGitHubResponse when the data is an array', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse({ data: [] }));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(UnexpectedGitHubResponse);
    });

    it('should throw UnexpectedGitHubResponse when the weeks are not an array', async () => {
      spy
        .mockReset()
        .mockResolvedValueOnce(builder.jsonResponse(builder.graphQLBody({
          createdAt: '2025-03-01T00:00:00Z'
        })))
        .mockResolvedValueOnce(builder.jsonResponse({
          data: {
            user: {
              createdAt: '2025-03-01T00:00:00Z',
              contributionsCollection: { contributionCalendar: { weeks: {} } }
            }
          }
        }));

      await expect(
        provider.fetch('ramedina98', new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(UnexpectedGitHubResponse);
    });
  });
});
