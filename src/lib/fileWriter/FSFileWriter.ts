import { dirname } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

import type { FileWriter } from './FileWriter.js';

class FSFileWriter implements FileWriter {
  async write(path: string, content: string): Promise<void> {
    /* eslint-disable-next-line security/detect-non-literal-fs-filename */
    await mkdir(dirname(path), { recursive: true });
    /* eslint-disable-next-line security/detect-non-literal-fs-filename */
    await writeFile(path, content, 'utf-8');
  }
}

export default FSFileWriter;
