import ContributionsError from './ContributionsError.js';

class UserNotFound extends ContributionsError {
  constructor(login: string, options?: ErrorOptions) {
    super(`GitHub user ${login} was not found`, options);

    this.name = this.constructor.name;
  }
}

export default UserNotFound;
