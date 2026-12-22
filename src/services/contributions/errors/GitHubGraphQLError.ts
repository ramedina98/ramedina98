import ContributionsError from './ContributionsError.js';

class GitHubGraphQLError extends ContributionsError {
  constructor(options?: ErrorOptions) {
    super('GitHub returned GraphQL errors', options);

    this.name = this.constructor.name;
  }
}

export default GitHubGraphQLError;
