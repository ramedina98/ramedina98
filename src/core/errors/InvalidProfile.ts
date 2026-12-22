import ProfileError from './ProfileError.js';

class InvalidProfile extends ProfileError {
  readonly field: string;

  constructor(field: string, options?: ErrorOptions) {
    super(`Profile ${field} is required`, options);

    this.field = field;
    this.name = this.constructor.name;
  }
}

export default InvalidProfile;
