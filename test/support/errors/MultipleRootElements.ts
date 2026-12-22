import SVGParserError from './SVGParserError.js';

class MultipleRootElements extends SVGParserError {
  constructor(options?: ErrorOptions) {
    super('More than one root element', options);

    this.name = this.constructor.name;
  }
}

export default MultipleRootElements;
