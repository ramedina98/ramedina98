import {
  CouldNotReachGitHub,
  GitHubRespondedWithError,
  InvalidGitHubJSON
} from './errors/index.js';

type GraphQLVariables = Record<string, string>;

class GitHubGraphQLClient {
  private endpoint: string;
  private token: string;

  constructor(endpoint: string, token: string) {
    this.endpoint = endpoint;
    this.token = token;
  }

  async request(query: string, variables: GraphQLVariables): Promise<unknown> {
    const response = await this.send(query, variables);

    if (!response.ok) {
      throw new GitHubRespondedWithError(response.status);
    }

    return this.readBody(response);
  }

  private async send(query: string, variables: GraphQLVariables): Promise<Response> {
    try {
      return await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query, variables })
      });
    } catch (error) {
      throw new CouldNotReachGitHub({ cause: error });
    }
  }

  private async readBody(response: Response): Promise<unknown> {
    try {
      return await response.json();
    } catch (error) {
      throw new InvalidGitHubJSON({ cause: error });
    }
  }
}

export default GitHubGraphQLClient;
export type { GraphQLVariables };
