import { describe, expect, it } from 'vitest';
import { nestedRadius, radiusStyle } from './radius';

describe('radiusStyle', () => {
  it('passes the style through when no radius is given', () => {
    expect(radiusStyle(undefined, { color: 'red' })).toEqual({ color: 'red' });
  });

  it('maps every radius value to its token', () => {
    expect(radiusStyle('xxs')).toEqual({ '--tb-radius': 'var(--tb-radius-xxs)' });
    expect(radiusStyle('xs')).toEqual({ '--tb-radius': 'var(--tb-radius-xs)' });
    expect(radiusStyle('s', { color: 'red' })).toEqual({
      color: 'red',
      '--tb-radius': 'var(--tb-radius-s)',
    });
    expect(radiusStyle('m')).toEqual({ '--tb-radius': 'var(--tb-radius-m)' });
    expect(radiusStyle('l')).toEqual({ '--tb-radius': 'var(--tb-radius-l)' });
    expect(radiusStyle('pill')).toEqual({ '--tb-radius': 'var(--tb-radius-pill)' });
  });
});

describe('nestedRadius', () => {
  it('subtracts the padding from the parent radius', () => {
    expect(nestedRadius(24, 8, 12)).toBe(16);
    expect(nestedRadius(16, 6, 12)).toBe(10);
    expect(nestedRadius(20, 9.9, 12)).toBeCloseTo(10.1);
  });

  it('keeps working when the older half-radius heuristic would have bailed out', () => {
    expect(nestedRadius(16, 10, 12)).toBe(6);
    expect(nestedRadius(24, 11, 12)).toBe(13);
  });

  it('falls back to the own radius when the difference is not positive', () => {
    expect(nestedRadius(24, 24, 12)).toBe(12);
    expect(nestedRadius(24, 30, 12)).toBe(12);
    expect(nestedRadius(16, 16, 8)).toBe(8);
  });

  it('falls back to the own radius when the parent has no radius', () => {
    expect(nestedRadius(0, 0, 12)).toBe(12);
    expect(nestedRadius(-8, 0, 12)).toBe(12);
  });

  it('treats negative padding as zero', () => {
    expect(nestedRadius(24, -8, 12)).toBe(24);
  });
});
