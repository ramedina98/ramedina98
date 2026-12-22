import ProfileError from './ProfileError.js';

class InsecureProfileWebsite extends ProfileError {
  readonly website: string;

  constructor(website: string, options?: ErrorOptions) {
    super(`Profile website ${website} must start with https://`, options);

    this.website = website;
    this.name = this.constructor.name;
  }
}

export default InsecureProfileWebsite;
