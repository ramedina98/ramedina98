import { describe, expect, it } from 'vitest';

import DateFormatter from '../../../src/lib/formatters/DateFormatter.js';

describe('DateFormatter', () => {
  describe('toISODate', () => {
    it('should return the UTC date by default', () => {
      expect(DateFormatter.toISODate(new Date('2025-03-16T03:00:00Z'))).to.be.equal('2025-03-16');
    });

    it('should return the date in the given time zone', () => {
      expect(
        DateFormatter.toISODate(new Date('2025-03-16T03:00:00Z'), 'America/Mexico_City')
      ).to.be.equal('2025-03-15');
    });

    it('should pad the month and the day with zeros', () => {
      expect(
        DateFormatter.toISODate(new Date('2025-01-05T18:00:00Z'), 'America/Mexico_City')
      ).to.be.equal('2025-01-05');
    });
  });
});
