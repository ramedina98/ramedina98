import { beforeEach, describe, expect, it } from 'vitest';

import Profile from '../../src/core/Profile.js';
import StreakCard from '../../src/cards/StreakCard.js';
import SVGParser from '../support/SVGParser.js';
import Themes from '../../src/themes/Themes.js';
import type { CardData } from '../../src/cards/CardData.js';

describe('StreakCard', () => {
  let data: CardData;
  let parser: SVGParser;
  let streakCard: StreakCard;

  beforeEach(() => {
    data = {
      profile: new Profile({
        login: 'ramedina98',
        name: 'Ricardo Medina',
        role: 'Full-Stack Software Engineer',
        location: 'Guadalajara, Mexico (Remote)',
        headline: 'Backend engineer',
        website: 'https://richardmedina.dev',
        timeZone: 'America/Mexico_City'
      }),
      streak: {
        total: 12345,
        current: 7,
        longest: 45,
        longestStart: '2023-01-05',
        longestEnd: '2023-02-18',
        currentStart: '2025-03-13'
      },
      createdAt: '2022-08-10T12:00:00Z'
    };

    parser = new SVGParser(
      /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
      /&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g,
      /* eslint-disable-next-line security/detect-unsafe-regex */
      /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g
    );

    streakCard = new StreakCard();
  });

  describe('name', () => {
    it('should be streak', () => {
      expect(streakCard.getName()).to.be.equal('streak');
    });
  });

  describe('render', () => {
    it('should render a well formed SVG with a single svg root', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(() => parser.parse(svg)).not.to.throw();
    });

    it('should declare xmlns, width, height and viewBox on the root', () => {
      const svg = streakCard.render(data, Themes.DARK);
      const { rootAttributes } = parser.parse(svg);

      expect(rootAttributes.xmlns).to.be.equal('http://www.w3.org/2000/svg');
      expect(rootAttributes.width).to.match(/^\d+$/);
      expect(rootAttributes.height).to.match(/^\d+$/);
      expect(rootAttributes.viewBox).to.be.equal(
        `0 0 ${rootAttributes.width} ${rootAttributes.height}`
      );
    });

    it('should show the three section labels', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include('Total contributions');
      expect(svg).to.include('Current streak');
      expect(svg).to.include('Longest streak');
    });

    it('should show the total with thousands separators', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include('>12,345<');
    });

    it('should show the current and longest streak values', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include('>7<');
      expect(svg).to.include('>45<');
    });

    it('should show the range of the total from the join date until present', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include('Aug 10, 2022 - Present');
    });

    it('should show the start date of the current streak', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include('Mar 13, 2025');
    });

    it('should show the range of the longest streak', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include('Jan 5, 2023 - Feb 18, 2023');
    });

    it('should use the accent color for the current streak', () => {
      const svg = streakCard.render(data, Themes.LIGHT);

      expect(svg).to.match(
        /* eslint-disable-next-line security/detect-non-literal-regexp */
        new RegExp(`fill="${Themes.LIGHT.accent}"[^>]*>7<`, 'i')
      );
    });

    it('should use the colors of the dark theme', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include(Themes.DARK.bg);
      expect(svg).to.include(Themes.DARK.card);
      expect(svg).to.include(Themes.DARK.border);
      expect(svg).to.include(Themes.DARK.text);
      expect(svg).to.include(Themes.DARK.accent);
    });

    it('should use the colors of the light theme', () => {
      const svg = streakCard.render(data, Themes.LIGHT);

      expect(svg).to.include(Themes.LIGHT.bg);
      expect(svg).to.include(Themes.LIGHT.card);
      expect(svg).to.include(Themes.LIGHT.border);
      expect(svg).to.include(Themes.LIGHT.caption);
      expect(svg).to.include(Themes.LIGHT.accent);
    });

    it('should not use the colors of the other theme', () => {
      const svg = streakCard.render(data, Themes.LIGHT);

      expect(svg).not.to.include(Themes.DARK.bg);
      expect(svg).not.to.include(Themes.DARK.card);
    });

    it('should use the font family of the theme', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).to.include('Space Mono');
    });

    it('should not contain scripts, imports or external references', () => {
      const svg = streakCard.render(data, Themes.DARK);

      expect(svg).not.to.include('<script');
      expect(svg).not.to.include('<foreignObject');
      expect(svg).not.to.include('@import');
      expect(svg).not.to.match(/(?:href|src)=["']https?:/);
      expect(svg).not.to.match(/url\(\s*["']?https?:/);
    });

    it('should render without null or undefined when there is no streak', () => {
      const svg = streakCard.render(
        {
          ...data,
          streak: {
            total: 0,
            current: 0,
            longest: 0,
            longestStart: null,
            longestEnd: null,
            currentStart: null
          }
        },
        Themes.DARK
      );

      expect(() => parser.parse(svg)).not.to.throw();
      expect(svg).not.to.include('null');
      expect(svg).not.to.include('undefined');
      expect(svg).not.to.include('NaN');
    });
  });
});
