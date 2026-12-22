import type { Theme } from '../../themes/Theme.js';

import SVGFormatter from './SVGFormatter.js';

interface DocumentOptions {
  width: number;
  height: number;
  title: string;
  theme: Theme;
  content: string;
};

interface TextOptions {
  x: number;
  y: number;
  size: number;
  fill: string;
  content: string;
  weight?: number;
  anchor?: string;
};

interface LineOptions {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
};

class SVGElements {
  static document(options: DocumentOptions): string {
    const label = `role="img" aria-label="${SVGFormatter.escapeXml(options.title)}"`;
    const namespace = 'http://www.w3.org/2000/svg';
    const size = `width="${options.width}" height="${options.height}"`;
    const viewBox = `viewBox="0 0 ${options.width} ${options.height}"`;

    return [
      `<svg xmlns="${namespace}" ${size} ${viewBox} ${label}>`,
      SVGElements.frame(options),
      `<g font-family="${options.theme.fontFamily}">`,
      options.content,
      '</g>',
      '</svg>'
    ].join('\n');
  }

  static text(options: TextOptions): string {
    const position = `x="${options.x}" y="${options.y}"`;
    const paint = `fill="${options.fill}" font-size="${options.size}"`;

    const weight = SVGElements.attribute('font-weight', options.weight);
    const anchor = SVGElements.attribute('text-anchor', options.anchor);
    const content = SVGFormatter.escapeXml(options.content);

    return `<text ${position} ${paint}${weight}${anchor}>${content}</text>`;
  }

  static line(options: LineOptions): string {
    const from = `x1="${options.x1}" y1="${options.y1}"`;
    const to = `x2="${options.x2}" y2="${options.y2}"`;

    return `<line ${from} ${to} stroke="${options.stroke}" stroke-width="1"/>`;
  }

  private static frame(options: DocumentOptions): string {
    const inset = 6;
    const width = options.width - inset * 2;
    const height = options.height - inset * 2;

    return [
      `<rect width="${options.width}" height="${options.height}" rx="12" `
        + `fill="${options.theme.bg}"/>`,
      `<rect x="${inset}" y="${inset}" width="${width}" height="${height}" rx="8" `
        + `fill="${options.theme.card}" stroke="${options.theme.border}" stroke-width="1"/>`
    ].join('\n');
  }

  private static attribute(name: string, value: unknown): string {
    return value === undefined ? '' : ` ${name}="${value}"`;
  }
}

export default SVGElements;
export type { DocumentOptions, LineOptions, TextOptions };
