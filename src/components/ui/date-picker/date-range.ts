import type { DateRange } from '../../../lib/date';

export function isDateRange(value: Date | DateRange | null | undefined): value is DateRange {
  return value !== null && typeof value === 'object' && !(value instanceof Date);
}
