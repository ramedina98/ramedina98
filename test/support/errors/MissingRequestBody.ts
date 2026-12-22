import GitHubRequestReaderError from './GitHubRequestReaderError.js';

class MissingRequestBody extends GitHubRequestReaderError {
  constructor(options?: ErrorOptions) {
    super('The request has no JSON string body', options);

    this.name = this.constructor.name;
  }
}

export default MissingRequestBody;
