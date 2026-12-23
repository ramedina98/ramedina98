import { beforeEach, describe, expect, it } from 'vitest';

import Profile from '../../src/core/Profile.js';
import SVGParser from '../support/SVGParser.js';
import Themes from '../../src/themes/Themes.js';
import WhoamiCard from '../../src/cards/WhoamiCard.js';
import type { CardData } from '../../src/cards/CardData.js';

describe('WhoamiCard', () => {
  let data: CardData;
  let parser: SVGParser;

  beforeEach(() => {
    data = {
      profile: new Profile({
        login: 'ramedina98',
        name: 'Ricardo Medina',
        role: 'Full-Stack Software Engineer · Open to work',
        location: 'Guadalajara, Mexico (Remote)',
        headline: 'Backend engineer',
        website: 'https://richardmedina.dev',
        timeZone: 'America/Mexico_City'
      }),
      streak: {
        total: 10,
        current: 1,
        longest: 2,
        longestStart: '2025-03-10',
        longestEnd: '2025-03-11',
        currentStart: '2025-03-15'
      },
      createdAt: '2022-08-10T12:00:00Z'
    };

    parser = new SVGParser(
      /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
      /&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g,
      /* eslint-disable-next-line security/detect-unsafe-regex */
      /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g
    );
  });

  describe('name', () => {
    it('should be whoami', () => {
      expect(new WhoamiCard().getName()).to.be.equal('whoami');
    });
  });

  describe('render', () => {
    it('should render a well formed SVG with a single svg root', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(() => parser.parse(svg)).not.to.throw();
    });

    it('should declare xmlns, width, height and viewBox on the root', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);
      const { rootAttributes } = parser.parse(svg);

      expect(rootAttributes.xmlns).to.be.equal('http://www.w3.org/2000/svg');
      expect(rootAttributes.width).to.match(/^\d+$/);
      expect(rootAttributes.height).to.match(/^\d+$/);
      expect(rootAttributes.viewBox).to.be.equal(
        `0 0 ${rootAttributes.width} ${rootAttributes.height}`
      );
    });

    it('should show the whoami label without prompt symbols', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(svg).to.include('whoami');
    });

    it('should show the name, role, location and headline', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(svg).to.include('Ricardo Medina');
      expect(svg).to.include('Full-Stack Software Engineer · Open to work');
      expect(svg).to.include('Guadalajara, Mexico (Remote)');
      expect(svg).to.include('Backend engineer');
    });

    it('should show the website without the protocol', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(svg).to.include('richardmedina.dev');
      expect(svg).not.to.include('https://richardmedina.dev');
    });

    it('should show the month and year the account was created', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(svg).to.include('Joined Aug 2022');
    });

    it('should use the colors of the dark theme', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(svg).to.include(Themes.DARK.bg);
      expect(svg).to.include(Themes.DARK.card);
      expect(svg).to.include(Themes.DARK.border);
      expect(svg).to.include(Themes.DARK.text);
      expect(svg).to.include(Themes.DARK.accent);
    });

    it('should use the colors of the light theme', () => {
      const svg = new WhoamiCard().render(data, Themes.LIGHT);

      expect(svg).to.include(Themes.LIGHT.bg);
      expect(svg).to.include(Themes.LIGHT.card);
      expect(svg).to.include(Themes.LIGHT.border);
      expect(svg).to.include(Themes.LIGHT.muted);
      expect(svg).to.include(Themes.LIGHT.accent);
    });

    it('should not use the colors of the other theme', () => {
      const svg = new WhoamiCard().render(data, Themes.LIGHT);

      expect(svg).not.to.include(Themes.DARK.bg);
      expect(svg).not.to.include(Themes.DARK.card);
    });

    it('should use the font family of the theme', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(svg).to.include('Space Mono');
    });

    it('should escape the user text', () => {
      const svg = new WhoamiCard().render(
        {
          ...data,
          profile: new Profile({
            login: 'ramedina98',
            name: 'Ana & <Bob>',
            role: 'Full-Stack Software Engineer · Open to work',
            location: 'Guadalajara, Mexico (Remote)',
            headline: 'Say "hi"',
            website: 'https://richardmedina.dev',
            timeZone: 'America/Mexico_City'
          })
        },
        Themes.DARK
      );

      expect(svg).to.include('Ana &amp; &lt;Bob&gt;');
      expect(svg).not.to.include('Ana & <Bob>');
    });

    it('should stay well formed when the user text has special characters', () => {
      const svg = new WhoamiCard().render(
        {
          ...data,
          profile: new Profile({
            login: 'ramedina98',
            name: 'Ana & <Bob>',
            role: 'Full-Stack Software Engineer · Open to work',
            location: 'Guadalajara, Mexico (Remote)',
            headline: 'It\'s "quoted" & <tagged>',
            website: 'https://richardmedina.dev',
            timeZone: 'America/Mexico_City'
          })
        },
        Themes.DARK
      );

      expect(() => parser.parse(svg)).not.to.throw();
    });

    it('should stay well formed with a long headline', () => {
      const headline = 'Product-minded full-stack engineer building event-driven backends, '
        + 'fintech integrations and AI-assisted workflows.';
      const svg = new WhoamiCard().render(
        {
          ...data,
          profile: new Profile({
            login: 'ramedina98',
            name: 'Ricardo Medina',
            role: 'Full-Stack Software Engineer · Open to work',
            location: 'Guadalajara, Mexico (Remote)',
            headline,
            website: 'https://richardmedina.dev',
            timeZone: 'America/Mexico_City'
          })
        },
        Themes.DARK
      );

      expect(() => parser.parse(svg)).not.to.throw();
    });

    it('should show every word of a long headline', () => {
      const headline = 'Product-minded full-stack engineer building event-driven backends, '
        + 'fintech integrations and AI-assisted workflows.';
      const svg = new WhoamiCard().render(
        {
          ...data,
          profile: new Profile({
            login: 'ramedina98',
            name: 'Ricardo Medina',
            role: 'Full-Stack Software Engineer · Open to work',
            location: 'Guadalajara, Mexico (Remote)',
            headline,
            website: 'https://richardmedina.dev',
            timeZone: 'America/Mexico_City'
          })
        },
        Themes.DARK
      );

      expect(svg).to.include('Product-minded');
      expect(svg).to.include('backends,');
      expect(svg).to.include('workflows.');
    });

    it('should not contain scripts, imports or external references', () => {
      const svg = new WhoamiCard().render(data, Themes.DARK);

      expect(svg).not.to.include('<script');
      expect(svg).not.to.include('<foreignObject');
      expect(svg).not.to.include('@import');
      expect(svg).not.to.match(/(?:href|src)=["']https?:/);
      expect(svg).not.to.match(/url\(\s*["']?https?:/);
    });
  });
});
