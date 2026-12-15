import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('держит размер текста рядом с цветом', () => {
    expect(cn('text-m', 'text-primary-foreground')).toBe('text-m text-primary-foreground');
  });

  it('снимает конфликтующий размер и радиус, но не токены разных осей', () => {
    expect(cn('text-s text-m', 'rounded-control rounded-surface')).toBe(
      'text-m rounded-surface'
    );
    expect(cn('p-4', 'p-2', 'bg-surface')).toBe('p-2 bg-surface');
  });
});
