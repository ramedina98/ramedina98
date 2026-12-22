import { FileNotFound } from './errors/index.js';
import type { FileWriter } from './FileWriter.js';

class MemoryFileWriter implements FileWriter {
  private files: Record<string, string> = {};

  async write(path: string, content: string): Promise<void> {
    this.files[path] = content;
  }

  getFiles(): Record<string, string> {
    return { ...this.files };
  }

  read(path: string): string {
    const content = this.files[path];

    if (content === undefined) {
      throw new FileNotFound(path);
    }

    return content;
  }
}

export default MemoryFileWriter;
