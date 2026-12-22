/* eslint-disable security/detect-non-literal-fs-filename */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';

import FSFileWriter from '../../../src/lib/fileWriter/FSFileWriter.js';

describe('FSFileWriter', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'fs-file-writer-'));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  describe('write', () => {
    it('should write the content in the given path', async () => {
      const path = join(directory, 'card.svg');

      await new FSFileWriter().write(path, '<svg></svg>');

      expect(await readFile(path, 'utf-8')).to.be.equal('<svg></svg>');
    });

    it('should create the missing parent directories', async () => {
      const path = join(directory, 'assets', 'nested', 'card.svg');

      await new FSFileWriter().write(path, 'content');

      expect(await readFile(path, 'utf-8')).to.be.equal('content');
    });

    it('should overwrite an existing file', async () => {
      const path = join(directory, 'card.svg');

      await writeFile(path, 'old');
      await new FSFileWriter().write(path, 'new');

      expect(await readFile(path, 'utf-8')).to.be.equal('new');
    });

    it('should write into an already existing directory', async () => {
      await mkdir(join(directory, 'assets'));

      await new FSFileWriter().write(join(directory, 'assets', 'card.svg'), 'content');

      expect(
        await readFile(join(directory, 'assets', 'card.svg'), 'utf-8')
      ).to.be.equal('content');
    });

    it('should write non ASCII text as UTF-8', async () => {
      const path = join(directory, 'card.svg');

      await new FSFileWriter().write(path, 'Guadalajara · México');

      expect(await readFile(path, 'utf-8')).to.be.equal('Guadalajara · México');
    });

    it('should reject when the parent path is a file', async () => {
      const parent = join(directory, 'file');

      await writeFile(parent, 'content');

      await expect(
        new FSFileWriter().write(join(parent, 'card.svg'), 'content')
      ).rejects.toThrow();
    });
  });
});
