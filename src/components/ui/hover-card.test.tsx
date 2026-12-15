import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card';

const DELAY = 300;
const CLOSE_DELAY = 200;

function Card() {
  return (
    <HoverCard delay={DELAY}>
      <HoverCardTrigger>
        <button>Наведи</button>
      </HoverCardTrigger>
      <HoverCardContent>Подсказка</HoverCardContent>
    </HoverCard>
  );
}

function renderCard() {
  return render(
    <HoverCard delay={DELAY} closeDelay={CLOSE_DELAY}>
      <HoverCardTrigger>
        <button type="button">Правила</button>
      </HoverCardTrigger>
      <HoverCardContent aria-label="Подсказка">Текст подсказки</HoverCardContent>
    </HoverCard>
  );
}

function renderCardWithLink() {
  render(
    <HoverCard delay={DELAY} closeDelay={CLOSE_DELAY}>
      <HoverCardTrigger>
        <button type="button">Правила</button>
      </HoverCardTrigger>
      <HoverCardContent aria-label="Подсказка">
        <a href="#details">Подробности</a>
      </HoverCardContent>
    </HoverCard>
  );
  const trigger = screen.getByRole('button', { name: 'Правила' });
  act(() => {
    trigger.focus();
  });
  return {
    trigger,
    link: screen.getByRole('link', { name: 'Подробности' }),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('HoverCard', () => {
  it('открывается на HoverCardTrigger только после delay', () => {
    render(<Card />);
    const button = screen.getByRole('button', { name: 'Наведи' });

    fireEvent.mouseEnter(button);
    expect(screen.queryByText('Подсказка')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(DELAY - 1);
    });
    expect(screen.queryByText('Подсказка')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText('Подсказка')).toBeTruthy();
  });

  it('открывает по hover только после delay', () => {
    const { container } = renderCard();
    const root = container.firstElementChild as HTMLElement;

    fireEvent.mouseEnter(root);
    act(() => {
      vi.advanceTimersByTime(DELAY - 1);
    });
    expect(screen.queryByRole('dialog', { name: 'Подсказка' })).toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('dialog', { name: 'Подсказка' })).toBeTruthy();
  });

  it('Escape не крадёт фокус из постороннего поля', () => {
    const { container } = render(
      <>
        <HoverCard delay={DELAY} closeDelay={CLOSE_DELAY}>
          <HoverCardTrigger>
            <button type="button">Правила</button>
          </HoverCardTrigger>
          <HoverCardContent aria-label="Подсказка">Текст</HoverCardContent>
        </HoverCard>
        <input aria-label="Поиск" />
      </>
    );
    const root = container.querySelector<HTMLElement>('[data-slot="hover-card"]');
    if (!root) throw new Error('нет hover-card');
    const input = screen.getByRole('textbox', { name: 'Поиск' });

    fireEvent.mouseEnter(root);
    act(() => {
      vi.advanceTimersByTime(DELAY);
    });
    input.focus();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('Escape закрывает карточку, открытую наведением', () => {
    const { container } = renderCard();
    const root = container.firstElementChild as HTMLElement;

    fireEvent.mouseEnter(root);
    act(() => {
      vi.advanceTimersByTime(DELAY);
    });
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('закрывает после closeDelay на mouseleave', () => {
    const { container } = renderCard();
    const root = container.firstElementChild as HTMLElement;

    fireEvent.mouseEnter(root);
    act(() => {
      vi.advanceTimersByTime(DELAY);
    });
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.mouseLeave(root);
    act(() => {
      vi.advanceTimersByTime(CLOSE_DELAY - 1);
    });
    expect(screen.queryByRole('dialog')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('открывает сразу по фокусу на настоящей кнопке внутри триггера', () => {
    renderCard();
    const trigger = screen.getByRole('button', { name: 'Правила' });

    act(() => {
      trigger.focus();
    });

    expect(document.activeElement).toBe(trigger);
    expect(screen.getByRole('dialog', { name: 'Подсказка' })).toBeTruthy();
  });

  it('Escape закрывает карточку и возвращает фокус на кнопку внутри триггера', () => {
    const { trigger, link } = renderCardWithLink();
    act(() => {
      link.focus();
    });

    fireEvent.keyDown(link, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('не переоткрывается после Escape, хотя фокус вернулся на триггер', () => {
    const { link } = renderCardWithLink();
    act(() => {
      link.focus();
    });

    fireEvent.keyDown(link, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(DELAY * 2);
    });

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('не вешает role="button" и tabIndex на span-обёртку триггера', () => {
    const { container } = render(
      <HoverCard>
        <HoverCardTrigger>
          <button type="button">Открыть</button>
        </HoverCardTrigger>
        <HoverCardContent>Текст</HoverCardContent>
      </HoverCard>
    );
    const trigger = container.querySelector<HTMLElement>('[id$="-trigger"]');

    expect(trigger?.hasAttribute('role')).toBe(false);
    expect(trigger?.hasAttribute('tabindex')).toBe(false);
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('не делает неинтерактивный триггер кнопкой', () => {
    const { container } = render(
      <HoverCard>
        <HoverCardTrigger>
          <span>Правила</span>
        </HoverCardTrigger>
        <HoverCardContent>Текст</HoverCardContent>
      </HoverCard>
    );
    const trigger = container.querySelector<HTMLElement>('[id$="-trigger"]');

    expect(trigger?.hasAttribute('role')).toBe(false);
    expect(trigger?.hasAttribute('tabindex')).toBe(false);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
