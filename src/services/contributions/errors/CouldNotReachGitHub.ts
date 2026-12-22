import ContributionsError from './ContributionsError.js';

class CouldNotReachGitHub extends ContributionsError {
  constructor(options?: ErrorOptions) {
    super('Could not reach GitHub', options);

    this.name = this.constructor.name;
  }
}

export default CouldNotReachGitHub;
