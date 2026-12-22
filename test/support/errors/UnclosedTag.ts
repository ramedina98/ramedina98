import SVGParserError from './SVGParserError.js';

class UnclosedTag extends SVGParserError {
  constructor(tag: string, options?: ErrorOptions) {
    super(`Unclosed tag <${tag}>`, options);

    this.name = this.constructor.name;
  }
}

export default UnclosedTag;
