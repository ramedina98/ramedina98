class SVGFormatter {
  static escapeXml(text: string): string {
    return text
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll('\'', '&apos;');
  }

  static wrapText(text: string, maxChars: number): string[] {
    const words = text.split(/\s+/).filter((word) => word !== '');
    const pieces = words.flatMap((word) => SVGFormatter.splitWord(word, maxChars));
    const lines: string[] = [];

    let line = '';

    for (const piece of pieces) {
      const candidate = line === '' ? piece : `${line} ${piece}`;

      if (candidate.length <= maxChars) {
        line = candidate;
      } else {
        lines.push(line);

        line = piece;
      }
    }

    if (line !== '') {
      lines.push(line);
    }

    return lines;
  }

  static formatNumber(value: number): string {
    return value.toLocaleString('en-US');
  }

  private static splitWord(word: string, maxChars: number): string[] {
    const chunks: string[] = [];

    for (let start = 0; start < word.length; start += maxChars) {
      chunks.push(word.slice(start, start + maxChars));
    }

    return chunks;
  }
}

export default SVGFormatter;
