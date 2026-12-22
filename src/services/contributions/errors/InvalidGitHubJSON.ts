import ContributionsError from './ContributionsError.js';

class InvalidGitHubJSON extends ContributionsError {
  constructor(options?: ErrorOptions) {
    super('GitHub returned an invalid JSON', options);

    this.name = this.constructor.name;
  }
}

export default InvalidGitHubJSON;
