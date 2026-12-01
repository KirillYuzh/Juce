import { describe, expect, it } from 'vitest';
import { formatBytes } from './format-bytes';

describe('formatBytes', () => {
  it('keeps sizes below one kilobyte in bytes', () => {
    expect(formatBytes(0)).toBe('0 Б');
    expect(formatBytes(512)).toBe('512 Б');
    expect(formatBytes(1023)).toBe('1023 Б');
  });

  it('rounds kilobytes to a whole number', () => {
    expect(formatBytes(1024)).toBe('1 КБ');
    expect(formatBytes(1536)).toBe('2 КБ');
    expect(formatBytes(10 * 1024)).toBe('10 КБ');
  });

  it('shows one decimal place for megabytes and drops a trailing zero', () => {
    expect(formatBytes(1024 * 1024)).toBe('1 МБ');
    expect(formatBytes(1.25 * 1024 * 1024)).toBe('1.3 МБ');
    expect(formatBytes(10 * 1024 * 1024)).toBe('10 МБ');
    expect(formatBytes(1.5 * 1024 * 1024)).toBe('1.5 МБ');
  });

  it('carries over into the next unit when rounding reaches it', () => {
    expect(formatBytes(1048575)).toBe('1 МБ');
    expect(formatBytes(1023.6)).toBe('1 КБ');
  });

  it('treats invalid and non-positive sizes as zero', () => {
    expect(formatBytes(-5)).toBe('0 Б');
    expect(formatBytes(Number.NaN)).toBe('0 Б');
    expect(formatBytes(Number.POSITIVE_INFINITY)).toBe('0 Б');
    expect(formatBytes(Number.NEGATIVE_INFINITY)).toBe('0 Б');
  });

  it('rounds fractional bytes', () => {
    expect(formatBytes(0.4)).toBe('0 Б');
    expect(formatBytes(1.6)).toBe('2 Б');
  });
});
