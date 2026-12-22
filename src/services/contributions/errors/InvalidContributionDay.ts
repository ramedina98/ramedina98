import ContributionsError from './ContributionsError.js';

class InvalidContributionDay extends ContributionsError {
  constructor(options?: ErrorOptions) {
    super('GitHub response has an invalid contribution day', options);

    this.name = this.constructor.name;
  }
}

export default InvalidContributionDay;
