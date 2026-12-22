import DateFormatter from '../lib/formatters/DateFormatter.js';
import SVGElements from '../lib/svg/SVGElements.js';
import SVGFormatter from '../lib/svg/SVGFormatter.js';
import type { Theme } from '../themes/Theme.js';

import type { Card } from './Card.js';
import type { CardData } from './CardData.js';

const WIDTH = 600;
const PADDING = 36;
const HEADLINE_CHARS = 62;
const LINE_HEIGHT = 20;
const HEADLINE_Y = 160;
const META_GAP = 40;
const META_ROWS = 3;
const BOTTOM = 30;
const PROTOCOL = 'https://';

class WhoamiCard implements Card {
  getName(): string {
    return 'whoami';
  }

  render(data: CardData, theme: Theme): string {
    const lines = SVGFormatter.wrapText(
      data.profile.getHeadline(),
      HEADLINE_CHARS
    );

    const metaY = HEADLINE_Y + (lines.length - 1) * LINE_HEIGHT + META_GAP;

    return SVGElements.document({
      width: WIDTH,
      height: metaY + (META_ROWS - 1) * LINE_HEIGHT + BOTTOM,
      title: `${data.profile.getName()} - ${data.profile.getRole()}`,
      theme,
      content: [
        this.renderHeader(data, theme),
        this.renderHeadline(lines, theme),
        this.renderMeta(data, theme, metaY)
      ].join('\n')
    });
  }

  private renderHeader(data: CardData, theme: Theme): string {
    const x = PADDING;

    return [
      SVGElements.text({ x, y: 52, size: 14, fill: theme.accent, content: '~ $ whoami' }),
      SVGElements.text({
        x,
        y: 94,
        size: 28,
        weight: 700,
        fill: theme.text,
        content: data.profile.getName()
      }),
      SVGElements.text({
        x,
        y: 122,
        size: 14,
        fill: theme.muted,
        content: data.profile.getRole()
      })
    ].join('\n');
  }

  private renderHeadline(lines: string[], theme: Theme): string {
    return lines
      .map((line, index) => SVGElements.text({
        x: PADDING,
        y: HEADLINE_Y + index * LINE_HEIGHT,
        size: 13,
        fill: theme.text,
        content: line
      }))
      .join('\n');
  }

  private renderMeta(data: CardData, theme: Theme, y: number): string {
    const rows = [
      { content: data.profile.getLocation(), fill: theme.muted },
      { content: this.stripProtocol(data.profile.getWebsite()), fill: theme.accent },
      {
        content: `Joined ${DateFormatter.formatMonthYear(data.createdAt)}`,
        fill: theme.caption
      }
    ];

    return rows
      .map((row, index) => SVGElements.text({
        x: PADDING,
        y: y + index * LINE_HEIGHT,
        size: 12,
        fill: row.fill,
        content: row.content
      }))
      .join('\n');
  }

  private stripProtocol(website: string): string {
    return website.replace(PROTOCOL, '');
  }
}

export default WhoamiCard;
