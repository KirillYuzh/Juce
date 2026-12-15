import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { headingLevelClass, type HeadingLevel } from './heading';

const css = readFileSync('src/styles/tailwind.css', 'utf8');
const levels: HeadingLevel[] = [1, 2, 3, 4, 5, 6];

function levelSize(level: HeadingLevel): number {
  const match = new RegExp(`--text-h${level}:\\s*(\\d+)px`).exec(css);
  if (!match) throw new Error(`--text-h${level} has no px font-size`);
  return Number(match[1]);
}

describe('heading scale', () => {
  const sizes = levels.map(levelSize);

  it('starts at display size and never drops below body-adjacent text', () => {
    expect(sizes[0]).toBeGreaterThanOrEqual(32);
    expect(sizes[5]).toBeGreaterThanOrEqual(16);
  });

  it('descends strictly with a visible step at every level', () => {
    for (let index = 0; index < sizes.length - 1; index += 1) {
      const current = sizes[index];
      const next = sizes[index + 1];
      if (current === undefined || next === undefined) throw new Error('missing level size');
      expect(current - next).toBeGreaterThanOrEqual(2);
    }
  });

  it('maps every heading level to its scale utility', () => {
    for (const level of levels) {
      expect(headingLevelClass[level].split(' ')).toContain(`text-h${level}`);
    }
  });
});
