import { describe, expect, it } from 'vitest';

import Themes from '../../src/themes/Themes.js';

describe('Themes', () => {
  describe('DARK', () => {
    it('should be named dark', () => {
      expect(Themes.DARK.name).to.be.equal('dark');
    });

    it('should use the brand dark palette', () => {
      expect(Themes.DARK.bg).to.be.equal('#0D1117');
      expect(Themes.DARK.card).to.be.equal('#161B22');
      expect(Themes.DARK.border).to.be.equal('#30363D');
      expect(Themes.DARK.text).to.be.equal('#E6EDF3');
      expect(Themes.DARK.muted).to.be.equal('#C9D1D9');
      expect(Themes.DARK.caption).to.be.equal('#8B949E');
    });

    it('should use the brand accent', () => {
      expect(Themes.DARK.accent).to.be.equal('#FD7B41');
    });

    it('should use the brand font family', () => {
      expect(
        Themes.DARK.fontFamily
      ).to.be.equal('\'Space Mono\', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace');
    });
  });

  describe('LIGHT', () => {
    it('should be named light', () => {
      expect(Themes.LIGHT.name).to.be.equal('light');
    });

    it('should use the brand light palette', () => {
      expect(Themes.LIGHT.bg).to.be.equal('#FAF9F8');
      expect(Themes.LIGHT.card).to.be.equal('#FFFFFF');
      expect(Themes.LIGHT.border).to.be.equal('#D0DCDB');
      expect(Themes.LIGHT.text).to.be.equal('#000000');
      expect(Themes.LIGHT.muted).to.be.equal('#44474A');
      expect(Themes.LIGHT.caption).to.be.equal('#75777B');
    });

    it('should use the brand accent', () => {
      expect(Themes.LIGHT.accent).to.be.equal('#FD7B41');
    });

    it('should use the brand font family', () => {
      expect(
        Themes.LIGHT.fontFamily
      ).to.be.equal('\'Space Mono\', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace');
    });
  });
});
