import { describe, expect, it } from 'vitest';
import { formatCompact } from './format-compact';

describe('formatCompact', () => {
  it('оставляет числа меньше тысячи как есть', () => {
    expect(formatCompact(0)).toBe('0');
    expect(formatCompact(7)).toBe('7');
    expect(formatCompact(999)).toBe('999');
  });

  it('сокращает тысячи', () => {
    expect(formatCompact(1000)).toBe('1k');
    expect(formatCompact(1500)).toBe('1.5k');
    expect(formatCompact(1999)).toBe('2k');
  });

  it('переходит в миллионы на границе округления', () => {
    expect(formatCompact(999_999)).toBe('1M');
    expect(formatCompact(1_000_000)).toBe('1M');
    expect(formatCompact(2_500_000)).toBe('2.5M');
  });

  it('сохраняет знак и не печатает NaN', () => {
    expect(formatCompact(-1500)).toBe('-1.5k');
    expect(formatCompact(Number.NaN)).toBe('0');
    expect(formatCompact(Number.POSITIVE_INFINITY)).toBe('0');
  });
});
