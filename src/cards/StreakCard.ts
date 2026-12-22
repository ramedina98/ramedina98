import DateFormatter from '../lib/formatters/DateFormatter.js';
import SVGElements from '../lib/svg/SVGElements.js';
import SVGFormatter from '../lib/svg/SVGFormatter.js';
import type { Theme } from '../themes/Theme.js';

import type { Card } from './Card.js';
import type { CardData } from './CardData.js';

interface ColumnOptions {
  index: number;
  value: string;
  label: string;
  caption: string;
  valueFill: string;
  theme: Theme;
};

const WIDTH = 600;
const HEIGHT = 190;
const COLUMNS = 3;

class StreakCard implements Card {
  getName(): string {
    return 'streak';
  }

  render(data: CardData, theme: Theme): string {
    return SVGElements.document({
      width: WIDTH,
      height: HEIGHT,
      title: `${data.profile.getName()} - contributions and streaks`,
      theme,
      content: [
        this.renderDividers(theme),
        this.renderColumns(data, theme)
      ].join('\n')
    });
  }

  private renderColumns(data: CardData, theme: Theme): string {
    const streak = data.streak;

    return [
      this.renderColumn({
        index: 0,
        value: SVGFormatter.formatNumber(streak.total),
        label: 'Total contributions',
        caption: `${DateFormatter.formatDay(data.createdAt)} - Present`,
        valueFill: theme.text,
        theme
      }),
      this.renderColumn({
        index: 1,
        value: String(streak.current),
        label: 'Current streak',
        caption: this.currentCaption(data),
        valueFill: theme.accent,
        theme
      }),
      this.renderColumn({
        index: 2,
        value: String(streak.longest),
        label: 'Longest streak',
        caption: this.longestCaption(data),
        valueFill: theme.text,
        theme
      })
    ].join('\n');
  }

  private renderColumn(options: ColumnOptions): string {
    const x = this.columnCenter(options.index);

    return [
      SVGElements.text({
        x,
        y: 98,
        size: 34,
        weight: 700,
        anchor: 'middle',
        fill: options.valueFill,
        content: options.value
      }),
      SVGElements.text({
        x,
        y: 130,
        size: 13,
        anchor: 'middle',
        fill: options.theme.muted,
        content: options.label
      }),
      SVGElements.text({
        x,
        y: 154,
        size: 11,
        anchor: 'middle',
        fill: options.theme.caption,
        content: options.caption
      })
    ].join('\n');
  }

  private renderDividers(theme: Theme): string {
    const columnWidth = WIDTH / COLUMNS;

    return [1, 2]
      .map((position) => SVGElements.line({
        x1: columnWidth * position,
        y1: 40,
        x2: columnWidth * position,
        y2: HEIGHT - 40,
        stroke: theme.border
      }))
      .join('\n');
  }

  private columnCenter(index: number): number {
    const columnWidth = WIDTH / COLUMNS;

    return columnWidth * index + columnWidth / 2;
  }

  private currentCaption(data: CardData): string {
    if (data.streak.currentStart === null) {
      return 'No active streak';
    }

    return `Since ${DateFormatter.formatDay(data.streak.currentStart)}`;
  }

  private longestCaption(data: CardData): string {
    if (data.streak.longestStart === null || data.streak.longestEnd === null) {
      return 'No streak yet';
    }

    const start = DateFormatter.formatDay(data.streak.longestStart);
    const end = DateFormatter.formatDay(data.streak.longestEnd);

    return `${start} - ${end}`;
  }
}

export default StreakCard;
