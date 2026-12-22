import ContributionsError from './ContributionsError.js';

class GitHubRespondedWithError extends ContributionsError {
  readonly status: number;

  constructor(status: number, options?: ErrorOptions) {
    super(`GitHub responded with status ${status}`, options);

    this.status = status;
    this.name = this.constructor.name;
  }
}

export default GitHubRespondedWithError;
