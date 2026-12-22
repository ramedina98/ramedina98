import type { Theme } from '../themes/Theme.js';

import type { CardData } from './CardData.js';

interface Card {
  getName(): string;
  render(data: CardData, theme: Theme): string;
}

export type { Card };
