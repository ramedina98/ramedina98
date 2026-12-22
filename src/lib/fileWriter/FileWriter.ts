interface FileWriter {
  write(path: string, content: string): Promise<void>;
}

export type { FileWriter };
