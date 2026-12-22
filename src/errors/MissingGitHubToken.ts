import AppError from './AppError.js';

class MissingGitHubToken extends AppError {
  constructor(options?: ErrorOptions) {
    super('GITHUB_TOKEN environment variable is required', options);

    this.name = this.constructor.name;
  }
}

export default MissingGitHubToken;
