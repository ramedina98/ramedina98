import SVGParserError from './SVGParserError.js';

class UnbalancedClosingTag extends SVGParserError {
  constructor(tag: string, options?: ErrorOptions) {
    super(`Unbalanced closing tag </${tag}>`, options);

    this.name = this.constructor.name;
  }
}

export default UnbalancedClosingTag;
