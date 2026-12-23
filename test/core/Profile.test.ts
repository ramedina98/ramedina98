import { describe, expect, it } from 'vitest';

import Profile from '../../src/core/Profile.js';
import { InsecureProfileWebsite, InvalidProfile } from '../../src/core/errors/index.js';

const buildData = () => ({
  login: 'ramedina98',
  name: 'Ricardo Medina',
  role: 'Full-Stack Software Engineer',
  location: 'Guadalajara, Mexico (Remote)',
  headline: 'Product-minded full-stack engineer.',
  website: 'https://richardmedina.dev',
  timeZone: 'America/Mexico_City'
});

describe('Profile', () => {
  describe('getters', () => {
    it('should expose every field given in the constructor', () => {
      const profile = new Profile(buildData());

      expect(profile.getLogin()).to.be.equal('ramedina98');
      expect(profile.getName()).to.be.equal('Ricardo Medina');
      expect(profile.getRole()).to.be.equal('Full-Stack Software Engineer');
      expect(profile.getLocation()).to.be.equal('Guadalajara, Mexico (Remote)');
      expect(profile.getHeadline()).to.be.equal('Product-minded full-stack engineer.');
      expect(profile.getWebsite()).to.be.equal('https://richardmedina.dev');
      expect(profile.getTimeZone()).to.be.equal('America/Mexico_City');
    });
  });

  describe('validate', () => {
    it('should not throw when every field is valid', () => {
      expect(() => new Profile(buildData()).validate()).not.to.throw();
    });

    it('should throw InvalidProfile when the time zone is empty', () => {
      const profile = new Profile({ ...buildData(), timeZone: '' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when the time zone does not exist', () => {
      const profile = new Profile({ ...buildData(), timeZone: 'Mars/Olympus_Mons' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when the login is empty', () => {
      const profile = new Profile({ ...buildData(), login: '' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when the name is empty', () => {
      const profile = new Profile({ ...buildData(), name: '' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when the role is empty', () => {
      const profile = new Profile({ ...buildData(), role: '' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when the location is empty', () => {
      const profile = new Profile({ ...buildData(), location: '' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when the headline is empty', () => {
      const profile = new Profile({ ...buildData(), headline: '' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when the website is empty', () => {
      const profile = new Profile({ ...buildData(), website: '' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InvalidProfile when a required field has only whitespace', () => {
      const profile = new Profile({ ...buildData(), name: '   ' });

      expect(() => profile.validate()).to.throw(InvalidProfile);
    });

    it('should throw InsecureProfileWebsite when the website uses http', () => {
      const profile = new Profile({ ...buildData(), website: 'http://richardmedina.dev' });

      expect(() => profile.validate()).to.throw(InsecureProfileWebsite);
    });

    it('should throw InsecureProfileWebsite when the website has no protocol', () => {
      const profile = new Profile({ ...buildData(), website: 'richardmedina.dev' });

      expect(() => profile.validate()).to.throw(InsecureProfileWebsite);
    });

    it('should throw an error named InvalidProfile', () => {
      const profile = new Profile({ ...buildData(), name: '' });

      expect(() => profile.validate()).to.throw().with.property('name', 'InvalidProfile');
    });
  });
});
