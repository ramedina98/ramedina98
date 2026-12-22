import { describe, expect, it } from 'vitest';

import SVGFormatter from '../../../src/lib/svg/SVGFormatter.js';

describe('SVGFormatter', () => {
  describe('escapeXml', () => {
    it('should keep a text without special characters', () => {
      expect(SVGFormatter.escapeXml('Ricardo Medina')).to.be.equal('Ricardo Medina');
    });

    it('should escape the ampersand', () => {
      expect(SVGFormatter.escapeXml('R&D')).to.be.equal('R&amp;D');
    });

    it('should escape the angle brackets', () => {
      expect(SVGFormatter.escapeXml('<b>')).to.be.equal('&lt;b&gt;');
    });

    it('should escape the double quote', () => {
      expect(SVGFormatter.escapeXml('say "hi"')).to.be.equal('say &quot;hi&quot;');
    });

    it('should escape the single quote', () => {
      expect(SVGFormatter.escapeXml('it\'s')).to.be.equal('it&apos;s');
    });

    it('should return an empty string when the text is empty', () => {
      expect(SVGFormatter.escapeXml('')).to.be.equal('');
    });

    it('should escape again the ampersand of an already escaped entity', () => {
      expect(SVGFormatter.escapeXml('&amp;')).to.be.equal('&amp;amp;');
    });
  });

  describe('wrapText', () => {
    it('should keep a short text in a single line', () => {
      expect(SVGFormatter.wrapText('hello world', 20)).to.be.deep.equal(['hello world']);
    });

    it('should break the text between words when a line would exceed maxChars', () => {
      expect(
        SVGFormatter.wrapText('one two three four', 9)
      ).to.be.deep.equal(['one two', 'three', 'four']);
    });

    it('should fill a line up to exactly maxChars', () => {
      expect(SVGFormatter.wrapText('abc def ghi', 7)).to.be.deep.equal(['abc def', 'ghi']);
    });

    it('should collapse repeated whitespace', () => {
      expect(
        SVGFormatter.wrapText('  one   two \n three  ', 20)
      ).to.be.deep.equal(['one two three']);
    });

    it('should split a word longer than maxChars', () => {
      expect(SVGFormatter.wrapText('abcdefghij', 4)).to.be.deep.equal(['abcd', 'efgh', 'ij']);
    });

    it('should not split a word that fits in maxChars', () => {
      expect(SVGFormatter.wrapText('abcd efgh', 4)).to.be.deep.equal(['abcd', 'efgh']);
    });

    it('should return no lines when the text is empty', () => {
      expect(SVGFormatter.wrapText('', 10)).to.be.deep.equal([]);
    });

    it('should return no lines when the text has only whitespace', () => {
      expect(SVGFormatter.wrapText('   ', 10)).to.be.deep.equal([]);
    });
  });

  describe('formatNumber', () => {
    it('should keep numbers under one thousand', () => {
      expect(SVGFormatter.formatNumber(999)).to.be.equal('999');
    });

    it('should use a comma as thousands separator', () => {
      expect(SVGFormatter.formatNumber(1234)).to.be.equal('1,234');
    });

    it('should separate every group of three digits', () => {
      expect(SVGFormatter.formatNumber(1234567)).to.be.equal('1,234,567');
    });

    it('should format zero', () => {
      expect(SVGFormatter.formatNumber(0)).to.be.equal('0');
    });
  });
});
