import AppError from './AppError.js';

class MissingGitHubGraphQLURL extends AppError {
  constructor(options?: ErrorOptions) {
    super('GITHUB_GRAPHQL_URL environment variable is required', options);

    this.name = this.constructor.name;
  }
}

export default MissingGitHubGraphQLURL;
