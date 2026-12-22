import type { Configuration } from './Configuration.js';

import { MissingGitHubGraphQLURL, MissingGitHubToken } from './errors/index.js';

class EnvConfiguration implements Configuration {
  private gitHubGraphQLURL: string;
  private gitHubToken: string;

  constructor() {
    this.gitHubGraphQLURL = '';
    this.gitHubToken = '';
  }

  load(): void {
    this.gitHubGraphQLURL = this.readGitHubGraphQLURL();
    this.gitHubToken = this.readGitHubToken();
  }

  getGitHubGraphQLURL(): string {
    return this.gitHubGraphQLURL;
  }

  getGitHubToken(): string {
    return this.gitHubToken;
  }

  private readGitHubGraphQLURL(): string {
    const url = process.env.GITHUB_GRAPHQL_URL;

    if (url === undefined || url.trim() === '') {
      throw new MissingGitHubGraphQLURL();
    }

    return url;
  }

  private readGitHubToken(): string {
    const token = process.env.GITHUB_TOKEN;

    if (token === undefined || token.trim() === '') {
      throw new MissingGitHubToken();
    }

    return token;
  }
}

export default EnvConfiguration;
