import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/components/ui/Typography/Typography.module.css', 'utf8');

function levelSize(level: number): number {
  const match = new RegExp(`:where\\(\\.level${level}\\)\\s*\\{[^}]*font-size:\\s*(\\d+)px`).exec(
    css
  );
  if (!match) throw new Error(`level${level} has no px font-size`);
  return Number(match[1]);
}

describe('heading scale', () => {
  const sizes = [1, 2, 3, 4, 5, 6].map(levelSize);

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
});
