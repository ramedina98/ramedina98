import { beforeEach, describe, expect, it } from 'vitest';

import EnvConfiguration from '../src/EnvConfiguration.js';

import { MissingGitHubGraphQLURL, MissingGitHubToken } from '../src/errors/index.js';

describe('EnvConfiguration', () => {
  beforeEach(() => {
    delete process.env.GITHUB_GRAPHQL_URL;
    delete process.env.GITHUB_TOKEN;
  });

  it('should load the GitHub GraphQL URL from env', () => {
    process.env.GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';
    process.env.GITHUB_TOKEN = 'secret-token';

    const config = new EnvConfiguration();

    config.load();

    expect(config.getGitHubGraphQLURL()).to.be.equal('https://api.github.com/graphql');
  });

  it('should load the GitHub token from env', () => {
    process.env.GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';
    process.env.GITHUB_TOKEN = 'secret-token';

    const config = new EnvConfiguration();

    config.load();

    expect(config.getGitHubToken()).to.be.equal('secret-token');
  });

  it('should return empty values before loading', () => {
    const config = new EnvConfiguration();

    expect(config.getGitHubGraphQLURL()).to.be.equal('');
    expect(config.getGitHubToken()).to.be.equal('');
  });

  it('should throw MissingGitHubGraphQLURL when the URL is not set', () => {
    process.env.GITHUB_TOKEN = 'secret-token';

    const config = new EnvConfiguration();

    expect(() => config.load()).to.throw(MissingGitHubGraphQLURL);
  });

  it('should throw MissingGitHubGraphQLURL when the URL has only whitespace', () => {
    process.env.GITHUB_GRAPHQL_URL = '   ';
    process.env.GITHUB_TOKEN = 'secret-token';

    const config = new EnvConfiguration();

    expect(() => config.load()).to.throw(MissingGitHubGraphQLURL);
  });

  it('should throw MissingGitHubToken when the token is not set', () => {
    process.env.GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';

    const config = new EnvConfiguration();

    expect(() => config.load()).to.throw(MissingGitHubToken);
  });

  it('should throw MissingGitHubToken when the token has only whitespace', () => {
    process.env.GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';
    process.env.GITHUB_TOKEN = '   ';

    const config = new EnvConfiguration();

    expect(() => config.load()).to.throw(MissingGitHubToken);
  });
});
