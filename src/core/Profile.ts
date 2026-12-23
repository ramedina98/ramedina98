import { InsecureProfileWebsite, InvalidProfile } from './errors/index.js';

interface ProfileData {
  login: string;
  name: string;
  role: string;
  location: string;
  headline: string;
  website: string;
  timeZone: string;
}

const SECURE_PREFIX = 'https://';

class Profile {
  private login: string;
  private name: string;
  private role: string;
  private location: string;
  private headline: string;
  private website: string;
  private timeZone: string;

  constructor(data: ProfileData) {
    this.login = data.login;
    this.name = data.name;
    this.role = data.role;
    this.location = data.location;
    this.headline = data.headline;
    this.website = data.website;
    this.timeZone = data.timeZone;
  }

  getLogin(): string {
    return this.login;
  }

  getName(): string {
    return this.name;
  }

  getRole(): string {
    return this.role;
  }

  getLocation(): string {
    return this.location;
  }

  getHeadline(): string {
    return this.headline;
  }

  getWebsite(): string {
    return this.website;
  }

  getTimeZone(): string {
    return this.timeZone;
  }

  validate(): void {
    this.requireFilled('login', this.login);
    this.requireFilled('name', this.name);
    this.requireFilled('role', this.role);
    this.requireFilled('location', this.location);
    this.requireFilled('headline', this.headline);
    this.requireFilled('website', this.website);
    this.requireSecureWebsite();
    this.requireValidTimeZone();
  }

  private requireFilled(field: string, value: string): void {
    if (value.trim() === '') {
      throw new InvalidProfile(field);
    }
  }

  private requireValidTimeZone(): void {
    if (!Intl.supportedValuesOf('timeZone').includes(this.timeZone)) {
      throw new InvalidProfile('timeZone');
    }
  }

  private requireSecureWebsite(): void {
    if (!this.website.startsWith(SECURE_PREFIX)) {
      throw new InsecureProfileWebsite(this.website);
    }
  }
}

export default Profile;
export type { ProfileData };
