import ContributionsError from './ContributionsError.js';

class UnexpectedGitHubResponse extends ContributionsError {
  constructor(options?: ErrorOptions) {
    super('GitHub response has an unexpected shape', options);

    this.name = this.constructor.name;
  }
}

export default UnexpectedGitHubResponse;
