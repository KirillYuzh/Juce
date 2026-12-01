import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Tooltip } from './Feedback';

const tooltip = () => {
  const element = document.querySelector('[role="tooltip"]');
  if (!element) throw new Error('Подсказка не отрендерена');
  return element;
};

describe('Tooltip', () => {
  it('закрывается по Escape и не уводит фокус', () => {
    render(
      <Tooltip text="Подсказка">
        <button>Кнопка</button>
      </Tooltip>
    );
    const button = screen.getByRole('button', { name: 'Кнопка' });
    act(() => {
      button.focus();
    });
    expect(tooltip().getAttribute('aria-hidden')).toBeNull();
    expect(tooltip().parentElement?.hasAttribute('data-open')).toBe(true);

    fireEvent.keyDown(button, { key: 'Escape' });

    expect(tooltip().getAttribute('aria-hidden')).toBe('true');
    expect(tooltip().parentElement?.hasAttribute('data-open')).toBe(false);
    expect(document.activeElement).toBe(button);
  });

  it('показывает подсказку при фокусе на вложенной кнопке', () => {
    const { container } = render(
      <Tooltip text="Подсказка">
        <button type="button">Кнопка</button>
      </Tooltip>
    );
    const tip = container.querySelector('[role="tooltip"]');

    expect(tip?.getAttribute('aria-hidden')).toBe('true');

    fireEvent.focus(screen.getByRole('button', { name: 'Кнопка' }));
    expect(tip?.hasAttribute('aria-hidden')).toBe(false);

    fireEvent.blur(screen.getByRole('button', { name: 'Кнопка' }), {
      relatedTarget: document.body,
    });
    expect(tip?.getAttribute('aria-hidden')).toBe('true');
  });

  it('дополняет существующий aria-describedby, не теряя его', () => {
    render(
      <Tooltip text="Подсказка">
        <button aria-describedby="hint">Кнопка</button>
      </Tooltip>
    );

    const describedBy = screen
      .getByRole('button', { name: 'Кнопка' })
      .getAttribute('aria-describedby');
    expect(describedBy).toBe(`hint ${tooltip().id}`);
  });

  it('не клонирует не-элемент', () => {
    const { container } = render(<Tooltip text="Подсказка">Просто текст</Tooltip>);

    expect(container.textContent).toContain('Просто текст');
    expect(tooltip().textContent).toBe('Подсказка');
  });
});
