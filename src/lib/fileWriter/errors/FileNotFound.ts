import FileWriterError from './FileWriterError.js';

class FileNotFound extends FileWriterError {
  readonly path: string;

  constructor(path: string, options?: ErrorOptions) {
    super(`File ${path} was not found`, options);

    this.path = path;
    this.name = this.constructor.name;
  }
}

export default FileNotFound;
