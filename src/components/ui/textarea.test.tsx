import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Textarea } from './textarea';

describe('Textarea', () => {
  it('убирает звёздочку по requiredMark={false}', () => {
    const { container } = render(
      <Textarea placeholder="Сообщение" required requiredMark={false} />
    );

    expect(screen.getByRole('textbox', { name: 'Сообщение' }).hasAttribute('required')).toBe(true);
    expect(container.textContent).not.toContain('*');
  });

  it('связывает ошибку с textarea', () => {
    render(<Textarea placeholder="Сообщение" error="Слишком коротко" />);
    const textarea = screen.getByRole('textbox', { name: 'Сообщение' });

    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(textarea.getAttribute('aria-describedby')).toBe(`${textarea.id}-error`);
  });
});
