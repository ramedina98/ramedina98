/* eslint-disable @typescript-eslint/no-explicit-any */
class SVGParserError extends Error {
  constructor(message: string, options?: ErrorOptions)
  constructor(options?: ErrorOptions)
  constructor(...args: any[]) {
    if (typeof args[0] === 'string') {
      super(...args);
    /* v8 ignore start */
    } else {
      super('SVG parser error', ...args);
    }
    /* v8 ignore stop */

    this.name = this.constructor.name;
  }
}

export default SVGParserError;
