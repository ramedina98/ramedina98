import { dirname } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

import type { FileWriter } from './FileWriter.js';

class FSFileWriter implements FileWriter {
  async write(path: string, content: string): Promise<void> {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content, 'utf-8');
  }
}

export default FSFileWriter;
