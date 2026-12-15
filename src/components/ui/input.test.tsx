import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Input } from './input';

describe('поля', () => {
  it('берёт placeholder как доступное имя и помечает обязательное поле', () => {
    const { container } = render(<Input placeholder="Почта" required />);
    const input = screen.getByRole('textbox', { name: 'Почта' });

    expect(input.hasAttribute('required')).toBe(true);
    expect(container.textContent).toContain('Почта*');
  });

  it('делает placeholder плавающим по умолчанию', () => {
    const { container } = render(<Input placeholder="Команда" />);
    const input = screen.getByRole('textbox', { name: 'Команда' });

    expect(input.getAttribute('placeholder')).toBe(' ');
    expect(container.textContent).toContain('Команда');
  });

  it('сохраняет подпись, если передан label', () => {
    render(<Input label="Почта" placeholder="you@example.com" required />);

    expect(screen.getByLabelText(/Почта/).hasAttribute('required')).toBe(true);
  });

  it('связывает подсказку, ошибку и aria-invalid с полем', () => {
    const { rerender } = render(<Input label="Почта" hint="Рабочая почта" />);
    const input = screen.getByLabelText('Почта');

    expect(input.getAttribute('aria-describedby')).toBe(`${input.id}-hint`);
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    rerender(<Input label="Почта" hint="Рабочая почта" error="Нужен адрес" />);
    const invalid = screen.getByLabelText('Почта');

    expect(invalid.getAttribute('aria-invalid')).toBe('true');
    expect(invalid.getAttribute('aria-describedby')).toBe(`${invalid.id}-error`);
    expect(screen.getByRole('alert').textContent).toBe('Нужен адрес');
  });

  it('в варианте default оставляет placeholder нативным и не рисует оверлей', () => {
    const { container } = render(<Input variant="default" placeholder="Электронная почта" />);
    const input = screen.getByRole('textbox', { name: 'Электронная почта' });

    expect(input.getAttribute('placeholder')).toBe('Электронная почта');
    expect(container.textContent).not.toContain('Электронная почта');
  });

  it('в варианте default показывает статичную подпись label', () => {
    const { container } = render(
      <Input variant="default" label="Почта" placeholder="you@example.com" />
    );
    const input = screen.getByLabelText('Почта');

    expect(input.getAttribute('placeholder')).toBe('you@example.com');
    expect(container.querySelector('label')?.textContent).toBe('Почта');
  });

  it('в варианте floating уводит текст поля в оверлей', () => {
    const { container } = render(<Input variant="floating" placeholder="Telegram" />);
    const input = screen.getByRole('textbox', { name: 'Telegram' });

    expect(input.getAttribute('placeholder')).toBe(' ');
    expect(container.textContent).toContain('Telegram');
  });

  it('в варианте floating делает плавающим label и сохраняет доступное имя', () => {
    const { container } = render(
      <Input variant="floating" label="Почта" placeholder="you@example.com" required />
    );
    const input = screen.getByRole('textbox', { name: 'Почта' });

    expect(input.getAttribute('placeholder')).toBe(' ');
    expect(container.querySelector('label')).toBeNull();
    expect(container.textContent).toContain('Почта*');
  });

  it('держит одинаковый радиус для всех размеров', () => {
    const { container, rerender } = render(<Input size="s" placeholder="Поле" />);
    const input = container.querySelector('[data-slot="input"]');

    for (const size of ['s', 'm', 'l'] as const) {
      rerender(<Input size={size} placeholder="Поле" />);
      expect(input?.getAttribute('class')).toContain('rounded-tb-control');
      expect(input?.getAttribute('class')).not.toMatch(/\brounded-(xs|s|m|l)\b/);
    }
  });

  it('приравнивает горизонтальный отступ к радиусу и добавляет место под suffix', () => {
    const { container, rerender } = render(<Input placeholder="Поле" />);
    const input = container.querySelector<HTMLInputElement>('[data-slot="input"]');
    const radius = 'var(--tb-radius, var(--tb-radius-control))';

    expect(input?.style.paddingInlineStart).toBe(radius);
    expect(input?.style.paddingInlineEnd).toBe(radius);

    rerender(<Input placeholder="Поле" suffixSlot="₽" />);
    expect(input?.style.paddingInlineEnd).toBe(`calc(${radius} + var(--tb-space-10))`);
  });
});
