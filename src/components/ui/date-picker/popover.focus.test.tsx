import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';

function renderPopover(children?: ReactNode) {
  render(
    <Popover defaultOpen>
      <PopoverTrigger>Выбрать</PopoverTrigger>
      <PopoverContent aria-label="Выбор даты">
        {children ?? (
          <>
            <button type="button">Первый</button>
            <button type="button">Последний</button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
  return {
    trigger: screen.getByRole('button', { name: 'Выбрать' }),
    content: screen.getByRole('dialog'),
    first: screen.queryByRole('button', { name: 'Первый' }),
    last: screen.queryByRole('button', { name: 'Последний' }),
  };
}

describe('PopoverContent как немодальный диалог', () => {
  it('объявляет диалог с доступным именем и без modal-семантики', () => {
    const { content } = renderPopover();

    expect(content.getAttribute('role')).toBe('dialog');
    expect(content.getAttribute('aria-label')).toBe('Выбор даты');
    expect(content.hasAttribute('aria-modal')).toBe(false);
  });

  it('не объявляет aria-modal и для роли listbox', () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Выбрать</PopoverTrigger>
        <PopoverContent role="listbox" aria-label="Список">
          <div role="option">Пункт</div>
        </PopoverContent>
      </Popover>
    );

    const listbox = screen.getByRole('listbox', { name: 'Список' });
    expect(listbox.hasAttribute('aria-modal')).toBe(false);
  });

  it('не ловит Tab: с последнего элемента фокус уходит из поповера', () => {
    const { first, last } = renderPopover();
    if (!first || !last) throw new Error('фокусируемые элементы не отрендерились');

    last.focus();
    expect(fireEvent.keyDown(last, { key: 'Tab' })).toBe(true);

    first.focus();
    expect(fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })).toBe(true);
  });

  it('не ловит Tab, когда внутри нечего фокусировать', () => {
    const { content } = renderPopover('Только текст');

    expect(fireEvent.keyDown(content, { key: 'Tab' })).toBe(true);
  });

  it('после Escape закрывается и возвращает фокус на триггер', () => {
    const { trigger } = renderPopover();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('закрывается по клику снаружи', () => {
    renderPopover();

    fireEvent.pointerDown(document.body);

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('не отбирает фокус у поля, по которому кликнули снаружи', () => {
    const { trigger } = renderPopover();
    const outside = document.createElement('input');
    document.body.append(outside);
    const focusSpy = vi.spyOn(trigger, 'focus');

    fireEvent.pointerDown(outside);

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(focusSpy).not.toHaveBeenCalled();

    outside.remove();
  });
});
