import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import GenerateProfileCardsUseCase from '../../src/useCases/GenerateProfileCardsUseCase.js';
// eslint-disable-next-line max-len
import MemoryContributionsProvider from '../../src/services/contributions/MemoryContributionsProvider.js';
import MemoryFileWriter from '../../src/lib/fileWriter/MemoryFileWriter.js';
import Profile from '../../src/core/Profile.js';
import StreakCard from '../../src/cards/StreakCard.js';
import SVGParser from '../support/SVGParser.js';
import WhoamiCard from '../../src/cards/WhoamiCard.js';
import { CouldNotReachGitHub } from '../../src/services/contributions/errors/index.js';
import { GenerateProfileCardsError } from '../../src/useCases/errors/index.js';

describe('GenerateProfileCardsUseCase', () => {
  let parser: SVGParser;
  let profile: Profile;
  let provider: MemoryContributionsProvider;
  let useCase: GenerateProfileCardsUseCase;
  let writer: MemoryFileWriter;

  beforeEach(() => {
    parser = new SVGParser(
      /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
      /&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g,
      /* eslint-disable-next-line security/detect-unsafe-regex */
      /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g
    );

    profile = new Profile({
      login: 'ramedina98',
      name: 'Ricardo Medina',
      role: 'Full-Stack Software Engineer',
      location: 'Guadalajara, Mexico (Remote)',
      headline: 'Backend engineer',
      website: 'https://richardmedina.dev',
      timeZone: 'America/Mexico_City'
    });

    provider = new MemoryContributionsProvider({
      createdAt: '2022-08-10T12:00:00Z',
      days: [
        { date: '2025-03-13', count: 5 },
        { date: '2025-03-14', count: 7 },
        { date: '2025-03-15', count: 9 }
      ]
    });

    writer = new MemoryFileWriter();
    useCase = new GenerateProfileCardsUseCase(
      provider,
      writer,
      new WhoamiCard(),
      new StreakCard(),
      'assets'
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('execute', () => {
    it('should write one file per card and theme', async () => {
      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z'));

      expect(writer.getFiles()).to.have.all.keys(
        'assets/whoami-dark.svg',
        'assets/whoami-light.svg',
        'assets/streak-dark.svg',
        'assets/streak-light.svg'
      );
    });

    it('should write well formed SVGs', async () => {
      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z'));

      expect(() => parser.parse(writer.read('assets/whoami-dark.svg'))).not.to.throw();
      expect(() => parser.parse(writer.read('assets/whoami-light.svg'))).not.to.throw();
      expect(() => parser.parse(writer.read('assets/streak-dark.svg'))).not.to.throw();
      expect(() => parser.parse(writer.read('assets/streak-light.svg'))).not.to.throw();
    });

    it('should render the whoami card with the profile and the join date', async () => {
      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z'));

      const svg = writer.read('assets/whoami-dark.svg');

      expect(svg).to.include('Ricardo Medina');
      expect(svg).to.include('Joined Aug 2022');
    });

    it('should render the streak card with the calculated streak', async () => {
      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z'));

      const svg = writer.read('assets/streak-dark.svg');

      expect(svg).to.include('>21<');
      expect(svg).to.include('>3<');
      expect(svg).to.include('Mar 13, 2025');
    });

    it('should use the date in the profile time zone as today', async () => {
      useCase = new GenerateProfileCardsUseCase(
        new MemoryContributionsProvider({
          createdAt: '2022-08-10T12:00:00Z',
          days: [
            { date: '2025-03-13', count: 5 },
            { date: '2025-03-14', count: 7 }
          ]
        }),
        writer,
        new WhoamiCard(),
        new StreakCard(),
        'assets'
      );

      await useCase.execute(profile, new Date('2025-03-16T03:00:00Z'));

      expect(writer.read('assets/streak-dark.svg')).to.not.include('No active streak');
    });

    it('should render the dark and the light variants with different colors', async () => {
      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z'));

      expect(writer.read('assets/streak-dark.svg')).to.include('#0D1117');
      expect(writer.read('assets/streak-light.svg')).to.include('#FAF9F8');
    });

    it('should ask the provider for the login of the profile', async () => {
      const spy = vi.spyOn(provider, 'fetch');

      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z'));

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('ramedina98', new Date('2025-03-15T10:00:00Z'));
    });

    it('should throw GenerateProfileCardsError when fetching the contributions fails', async () => {
      vi
        .spyOn(provider, 'fetch')
        .mockRejectedValueOnce(new CouldNotReachGitHub());

      await expect(
        useCase.execute(profile, new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(GenerateProfileCardsError);
    });

    it('should write nothing when fetching the contributions fails', async () => {
      vi
        .spyOn(provider, 'fetch')
        .mockRejectedValueOnce(new CouldNotReachGitHub());

      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z')).catch(() => undefined);

      expect(writer.getFiles()).to.be.deep.equal({});
    });

    it('should throw GenerateProfileCardsError when a card fails to render', async () => {
      vi
        .spyOn(StreakCard.prototype, 'render')
        .mockImplementation(() => {
          throw new Error('Render exploded');
        });

      await expect(useCase.execute(profile, new Date('2025-03-15T10:00:00Z')))
        .rejects.toThrow(GenerateProfileCardsError);
    });

    it('should write nothing when a card fails to render after another one succeeded', async () => {
      vi
        .spyOn(StreakCard.prototype, 'render')
        .mockImplementation(() => {
          throw new Error('Render exploded');
        });

      await useCase.execute(profile, new Date('2025-03-15T10:00:00Z')).catch(() => undefined);

      expect(writer.getFiles()).to.be.deep.equal({});
    });

    it('should throw GenerateProfileCardsError when writing a file fails', async () => {
      vi.spyOn(writer, 'write').mockRejectedValueOnce(new Error('Disk full'));

      await expect(
        useCase.execute(profile, new Date('2025-03-15T10:00:00Z'))
      ).rejects.toThrow(GenerateProfileCardsError);
    });
  });
});
