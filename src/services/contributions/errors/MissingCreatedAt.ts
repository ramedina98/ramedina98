import ContributionsError from './ContributionsError.js';

class MissingCreatedAt extends ContributionsError {
  constructor(options?: ErrorOptions) {
    super('GitHub response has no createdAt', options);

    this.name = this.constructor.name;
  }
}

export default MissingCreatedAt;
