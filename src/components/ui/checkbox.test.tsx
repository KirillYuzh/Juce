import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Checkbox } from './checkbox';

describe('Checkbox', () => {
  it('ставит indeterminate на DOM-узел и снимает его', () => {
    const { rerender } = render(<Checkbox label="Все" indeterminate />);
    const input = screen.getByRole('checkbox', { name: 'Все' }) as HTMLInputElement;

    expect(input.indeterminate).toBe(true);

    rerender(<Checkbox label="Все" />);
    expect(input.indeterminate).toBe(false);
  });
});
