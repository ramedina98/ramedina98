import type { Theme } from './Theme.js';

class Themes {
  private static readonly ACCENT = '#FD7B41';
  private static readonly FONT_FAMILY
    = '\'Space Mono\', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  static readonly DARK: Theme = {
    name: 'dark',
    bg: '#0D1117',
    card: '#161B22',
    border: '#30363D',
    text: '#E6EDF3',
    muted: '#C9D1D9',
    caption: '#8B949E',
    accent: Themes.ACCENT,
    fontFamily: Themes.FONT_FAMILY
  };

  static readonly LIGHT: Theme = {
    name: 'light',
    bg: '#FAF9F8',
    card: '#FFFFFF',
    border: '#D0DCDB',
    text: '#000000',
    muted: '#44474A',
    caption: '#75777B',
    accent: Themes.ACCENT,
    fontFamily: Themes.FONT_FAMILY
  };

  static readonly ALL: Theme[] = [Themes.DARK, Themes.LIGHT];
}

export default Themes;
