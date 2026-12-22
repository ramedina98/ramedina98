import SVGParserError from './SVGParserError.js';

class TextOutsideRoot extends SVGParserError {
  constructor(options?: ErrorOptions) {
    super('Text found outside of the root element', options);

    this.name = this.constructor.name;
  }
}

export default TextOutsideRoot;
