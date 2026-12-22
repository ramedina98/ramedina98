class DateFormatter {
  static toISODate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  static formatDay(value: string): string {
    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }

  static formatMonthYear(value: string): string {
    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }
}

export default DateFormatter;
