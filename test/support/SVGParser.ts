import {
  MultipleRootElements,
  RootIsNotSVG,
  TextOutsideRoot,
  UnbalancedClosingTag,
  UnclosedTag,
  UnescapedAmpersand,
  UnescapedAngleBracket
} from './errors/index.js';

interface SVGDocument {
  rootAttributes: Record<string, string>;
  tags: string[];
}

class SVGParser {
  private attribute: RegExp;
  private entity: RegExp;
  private rootAttributes: Record<string, string>;
  private rootClosed: boolean;
  private rootName: string | null;
  private stack: string[];
  private tag: RegExp;
  private tags: string[];

  constructor(attribute: RegExp, entity: RegExp, tag: RegExp) {
    this.attribute = attribute;
    this.entity = entity;
    this.tag = tag;

    this.rootAttributes = {};
    this.stack = [];
    this.tags = [];
    this.rootName = null;
    this.rootClosed = false;
  }

  parse(svg: string): SVGDocument {
    this.reset();

    const body = this.stripPrologAndComments(svg);

    let cursor = 0;

    for (const match of body.matchAll(this.tag)) {
      const [, closing, name, rawAttributes, selfClosing] = match;

      this.readText(body.slice(cursor, match.index));

      cursor = match.index + match[0].length;

      if (closing) {
        this.closeTag(name);
      } else {
        this.openTag(name, rawAttributes, Boolean(selfClosing));
      }
    }

    this.assertEscapedText(body.slice(cursor));
    this.assertComplete();

    return { rootAttributes: this.rootAttributes, tags: this.tags };
  }

  private reset(): void {
    this.stack = [];
    this.tags = [];
    this.rootName = null;
    this.rootAttributes = {};
    this.rootClosed = false;
  }

  private stripPrologAndComments(svg: string): string {
    return svg
      .replace(/^\s*<\?xml[^>]*\?>/, '')
      .replace(/<!--[\s\S]*?-->/g, '');
  }

  private readText(text: string): void {
    this.assertEscapedText(text);

    if (this.stack.length === 0 && text.trim() !== '') {
      throw new TextOutsideRoot();
    }
  }

  private openTag(name: string, rawAttributes: string, selfClosing: boolean): void {
    if (this.rootClosed) {
      throw new MultipleRootElements();
    }

    this.tags.push(name);

    if (this.rootName === null) {
      this.rootName = name;
      this.rootAttributes = this.parseAttributes(rawAttributes);
    }

    if (!selfClosing) {
      this.stack.push(name);
    } else if (this.stack.length === 0) {
      this.rootClosed = true;
    }
  }

  private closeTag(name: string): void {
    if (this.stack.pop() !== name) {
      throw new UnbalancedClosingTag(name);
    }

    if (this.stack.length === 0) {
      this.rootClosed = true;
    }
  }

  private assertComplete(): void {
    if (this.stack.length > 0) {
      throw new UnclosedTag(this.stack[this.stack.length - 1]);
    }

    if (this.rootName !== 'svg') {
      throw new RootIsNotSVG();
    }
  }

  private assertEscapedText(text: string): void {
    if (text.includes('<') || text.includes('>')) {
      throw new UnescapedAngleBracket(text);
    }

    if (text.replace(this.entity, '').includes('&')) {
      throw new UnescapedAmpersand(text);
    }
  }

  private parseAttributes(raw: string): Record<string, string> {
    const attributes: Record<string, string> = {};

    for (const match of raw.matchAll(this.attribute)) {
      const value = match[2] ?? match[3] ?? '';

      this.assertEscapedText(value);

      attributes[match[1]] = value;
    }

    return attributes;
  }
}

export default SVGParser;
export type { SVGDocument };
