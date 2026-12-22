import SVGParserError from './SVGParserError.js';

class UnescapedAmpersand extends SVGParserError {
  constructor(text: string, options?: ErrorOptions) {
    super(`Unescaped ampersand in: ${text}`, options);

    this.name = this.constructor.name;
  }
}

export default UnescapedAmpersand;
