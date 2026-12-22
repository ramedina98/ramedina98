import SVGParserError from './SVGParserError.js';

class RootIsNotSVG extends SVGParserError {
  constructor(options?: ErrorOptions) {
    super('The root element is not <svg>', options);

    this.name = this.constructor.name;
  }
}

export default RootIsNotSVG;
