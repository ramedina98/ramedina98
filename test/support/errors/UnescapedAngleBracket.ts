import SVGParserError from './SVGParserError.js';

class UnescapedAngleBracket extends SVGParserError {
  constructor(text: string, options?: ErrorOptions) {
    super(`Unescaped angle bracket in: ${text}`, options);

    this.name = this.constructor.name;
  }
}

export default UnescapedAngleBracket;
