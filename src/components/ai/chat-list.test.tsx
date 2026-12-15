import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ChatList, type ChatListItem } from './chat-list';

const chats: ChatListItem[] = [
  { id: 'a', title: 'Первый диалог', preview: 'Про горутины' },
  { id: 'b', title: 'Второй диалог', preview: 'Про матрицы' },
];

const items = () => Array.from(document.querySelectorAll<HTMLButtonElement>('[data-chat-item]'));

describe('ChatList', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  it('shows every chat and marks the active one', () => {
    render(<ChatList chats={chats} activeId="b" />);
    expect(screen.getByText('Первый диалог')).toBeTruthy();
    expect(items()).toHaveLength(2);
    expect(items()[1].getAttribute('aria-current')).toBe('true');
    expect(items()[0].getAttribute('aria-current')).toBeNull();
  });

  it('selects a chat on click', () => {
    const onSelect = vi.fn();
    render(<ChatList chats={chats} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Второй диалог'));
    expect(onSelect).toHaveBeenCalledWith('b');
  });

  it('filters chats by title and preview', () => {
    render(<ChatList chats={chats} />);
    fireEvent.change(screen.getByLabelText('Поиск по диалогам'), {
      target: { value: 'матриц' },
    });
    expect(screen.getByText('Второй диалог')).toBeTruthy();
    expect(screen.queryByText('Первый диалог')).toBeNull();
  });

  it('reports an empty search result', () => {
    render(<ChatList chats={chats} />);
    fireEvent.change(screen.getByLabelText('Поиск по диалогам'), {
      target: { value: 'квант' },
    });

    expect(items()).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toContain('Ничего не найдено');
  });

  it('keeps one live region and announces the result count', () => {
    render(<ChatList chats={chats} />);
    const region = screen.getByRole('status');
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.textContent).toBe('');

    fireEvent.change(screen.getByLabelText('Поиск по диалогам'), {
      target: { value: 'матриц' },
    });
    expect(screen.getByRole('status')).toBe(region);
    expect(region.textContent).toBe('Найдено 1');

    fireEvent.change(screen.getByLabelText('Поиск по диалогам'), {
      target: { value: 'квант' },
    });
    expect(screen.getByRole('status')).toBe(region);
    expect(region.textContent).toBe('Ничего не найдено');

    fireEvent.change(screen.getByLabelText('Поиск по диалогам'), { target: { value: '' } });
    expect(screen.getByRole('status')).toBe(region);
    expect(region.textContent).toBe('');
  });

  it('shows the empty text when there are no chats', () => {
    render(<ChatList chats={[]} />);

    const regions = screen.getAllByRole('status');
    expect(regions).toHaveLength(1);
    expect(regions[0].textContent).toBe('Здесь будут диалоги с помощником');
  });

  it('keeps the live region mounted for a custom empty text', () => {
    render(<ChatList chats={[]} emptyText="Пока пусто" />);

    expect(screen.getByRole('status').textContent).toBe('Пока пусто');
  });

  it('opens the actions menu and copies a chat', () => {
    const onCopy = vi.fn();
    render(<ChatList chats={chats} onCopy={onCopy} />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));
    expect(screen.getByRole('menu')).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: /Скопировать/ }));
    expect(onCopy).toHaveBeenCalledWith(chats[1]);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('downloads a chat from the menu', () => {
    const onDownload = vi.fn();
    render(<ChatList chats={chats} onDownload={onDownload} />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));
    fireEvent.click(screen.getByRole('menuitem', { name: /Скачать/ }));
    expect(onDownload).toHaveBeenCalledWith(chats[1]);
  });

  it('revokes the download blob and removes the link even when the click throws', () => {
    vi.useFakeTimers();
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:chat');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      throw new Error('click failed');
    });
    const absorb = () => undefined;
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.addEventListener('error', absorb);
    try {
      render(<ChatList chats={chats} />);
      fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));
      expect(() =>
        fireEvent.click(screen.getByRole('menuitem', { name: /Скачать/ }))
      ).not.toThrow();

      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(click).toHaveBeenCalledTimes(1);
      expect(document.querySelector('a[download]')).toBeNull();
      expect(revokeObjectURL).not.toHaveBeenCalled();

      act(() => vi.advanceTimersByTime(1000));
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:chat');
    } finally {
      window.removeEventListener('error', absorb);
      consoleError.mockRestore();
    }
  });

  it('renders the actions menu in a portal above the rows', () => {
    const onCopy = vi.fn();
    render(<ChatList chats={chats} onCopy={onCopy} />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));

    const menu = screen.getByRole('menu');
    expect(menu.parentElement).toBe(document.body);
    expect(menu.closest('[data-chat-list]')).toBeNull();
    expect(menu.className).toContain('bg-surface');
    expect(menu.className).toContain('z-[700]');
    expect(menu.className).toContain('shadow-popover');
    expect(menu.style.position).toBe('fixed');

    fireEvent.pointerDown(within(menu).getByRole('menuitem', { name: /Скопировать/ }));
    expect(screen.getByRole('menu')).toBeTruthy();
    fireEvent.click(within(menu).getByRole('menuitem', { name: /Скопировать/ }));
    expect(onCopy).toHaveBeenCalledWith(chats[1]);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('closes the actions menu on a pointer down outside', () => {
    render(<ChatList chats={chats} />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('moves focus with Home and End in the actions menu', () => {
    render(<ChatList chats={chats} />);
    const trigger = screen.getByLabelText('Действия с чатом «Второй диалог»');
    fireEvent.click(trigger);

    const menu = screen.getByRole('menu');
    const menuItems = within(menu).getAllByRole('menuitem');
    expect(document.activeElement).toBe(menuItems[0]);

    fireEvent.keyDown(menu, { key: 'End' });
    expect(document.activeElement).toBe(menuItems[menuItems.length - 1]);
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(document.activeElement).toBe(menuItems[0]);

    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes the actions menu when the trigger scrolls out of view', () => {
    render(<ChatList chats={chats} />);
    const trigger = screen.getByLabelText('Действия с чатом «Второй диалог»');
    const rect = {
      top: 10,
      bottom: 30,
      left: 10,
      right: 30,
      width: 20,
      height: 20,
    } as DOMRect;
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(rect);
    fireEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeTruthy();

    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({ ...rect, top: -100, bottom: -80 });
    act(() => {
      document.dispatchEvent(new Event('scroll'));
    });
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('moves focus with the arrow keys in the actions menu', () => {
    render(<ChatList chats={chats} onDelete={() => {}} />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));

    const menuItems = within(screen.getByRole('menu')).getAllByRole('menuitem');
    expect(document.activeElement).toBe(menuItems[0]);

    fireEvent.keyDown(menuItems[0], { key: 'ArrowDown' });
    expect(document.activeElement).toBe(menuItems[1]);
    fireEvent.keyDown(menuItems[1], { key: 'ArrowDown' });
    expect(document.activeElement).toBe(menuItems[2]);

    fireEvent.keyDown(menuItems[2], { key: 'ArrowDown' });
    expect(document.activeElement).toBe(menuItems[0]);
    fireEvent.keyDown(menuItems[0], { key: 'ArrowUp' });
    expect(document.activeElement).toBe(menuItems[2]);
  });

  it('moves focus with Home and End in the chat list', () => {
    render(<ChatList chats={chats} />);
    const search = screen.getByLabelText('Поиск по диалогам');
    fireEvent.keyDown(search, { key: 'End' });
    expect(document.activeElement).toBe(items()[1]);
    fireEvent.keyDown(items()[1], { key: 'Home' });
    expect(document.activeElement).toBe(items()[0]);
  });

  it('deletes a chat only after the alert dialog is confirmed', () => {
    const onDelete = vi.fn();
    render(<ChatList chats={chats} onDelete={onDelete} />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));
    fireEvent.click(screen.getByRole('menuitem', { name: /Удалить/ }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(document.querySelector('dialog')?.open).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(onDelete).toHaveBeenCalledWith('b');
    expect(document.querySelector('dialog')?.open).toBe(false);
  });

  it('keeps the chat when deletion is cancelled', async () => {
    const onDelete = vi.fn();
    render(<ChatList chats={chats} onDelete={onDelete} />);
    const trigger = screen.getByLabelText('Действия с чатом «Второй диалог»');
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('menuitem', { name: /Удалить/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Оставить' }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(document.querySelector('dialog')?.open).toBe(false);
    expect(screen.getByText('Второй диалог')).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('shows skeleton rows while loading', () => {
    render(<ChatList chats={[]} loading />);
    expect(document.querySelectorAll('[data-chat-skeleton]')).toHaveLength(4);
    expect(items()).toHaveLength(0);
    expect(screen.queryByText('Здесь будут диалоги с помощником')).toBeNull();
    expect(document.querySelector('[data-chat-list]')?.getAttribute('aria-busy')).toBe('true');
  });

  it('moves focus with the arrow keys', () => {
    render(<ChatList chats={chats} />);
    const search = screen.getByLabelText('Поиск по диалогам');
    fireEvent.keyDown(search, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(items()[0]);
    fireEvent.keyDown(items()[0], { key: 'ArrowDown' });
    expect(document.activeElement).toBe(items()[1]);
    fireEvent.keyDown(items()[1], { key: 'ArrowUp' });
    fireEvent.keyDown(items()[0], { key: 'ArrowUp' });
    expect(document.activeElement).toBe(search);
  });

  it('copies the chat text without a per-row clipboard hook', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

    render(<ChatList chats={chats} />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));
    fireEvent.click(screen.getByRole('menuitem', { name: /Скопировать/ }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('Второй диалог\n\nПро матрицы'));
  });

  it('keeps focus inside the list after a row is deleted', () => {
    function Deletable() {
      const [list, setList] = useState(chats);
      return (
        <ChatList
          chats={list}
          onDelete={(id) => setList((current) => current.filter((chat) => chat.id !== id))}
        />
      );
    }

    render(<Deletable />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Первый диалог»'));
    fireEvent.click(screen.getByRole('menuitem', { name: /Удалить/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));

    const remaining = items();
    expect(remaining).toHaveLength(1);
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(remaining[0]);
  });

  it('focuses the previous chat when the last row is deleted', () => {
    function Deletable() {
      const [list, setList] = useState(chats);
      return (
        <ChatList
          chats={list}
          onDelete={(id) => setList((current) => current.filter((chat) => chat.id !== id))}
        />
      );
    }

    render(<Deletable />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Второй диалог»'));
    fireEvent.click(screen.getByRole('menuitem', { name: /Удалить/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));

    expect(items()).toHaveLength(1);
    expect(document.activeElement).toBe(items()[0]);
  });

  it('returns focus to the search when the last chat is deleted', () => {
    function Deletable() {
      const [list, setList] = useState([chats[0]]);
      return (
        <ChatList
          chats={list}
          onDelete={(id) => setList((current) => current.filter((chat) => chat.id !== id))}
        />
      );
    }

    render(<Deletable />);
    fireEvent.click(screen.getByLabelText('Действия с чатом «Первый диалог»'));
    fireEvent.click(screen.getByRole('menuitem', { name: /Удалить/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));

    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(screen.getByLabelText('Поиск по диалогам'));
  });

  it('sanitizes the download file name', () => {
    vi.useFakeTimers();
    const downloads: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      downloads.push(this.download);
    });
    const createObjectURL = vi.fn(() => 'blob:chat');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));

    render(<ChatList chats={[{ id: 'x', title: 'План/на\nнеделю' }]} />);
    fireEvent.click(screen.getByLabelText(/Действия с чатом/));
    fireEvent.click(screen.getByRole('menuitem', { name: /Скачать/ }));

    expect(downloads).toEqual(['План на неделю.txt']);
    vi.advanceTimersByTime(1000);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:chat');

    click.mockRestore();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('removes characters that are invalid in Windows file names', () => {
    vi.useFakeTimers();
    const downloads: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      downloads.push(this.download);
    });
    const createObjectURL = vi.fn(() => 'blob:chat');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));

    render(<ChatList chats={[{ id: 'w', title: 'Отчёт: что? <да>' }]} />);
    fireEvent.click(screen.getByLabelText(/Действия с чатом/));
    fireEvent.click(screen.getByRole('menuitem', { name: /Скачать/ }));

    expect(downloads).toEqual(['Отчёт что да.txt']);

    click.mockRestore();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('does not refilter when the query and chats stay the same', () => {
    let filterCalls = 0;
    const counting = new Proxy(chats, {
      get(target, prop, receiver) {
        if (prop === 'filter') filterCalls += 1;
        return Reflect.get(target, prop, receiver);
      },
    });

    function Harness() {
      const [, setTick] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setTick((tick) => tick + 1)}>
            Обновить
          </button>
          <ChatList chats={counting} />
        </>
      );
    }

    render(<Harness />);
    fireEvent.change(screen.getByLabelText('Поиск по диалогам'), {
      target: { value: 'диалог' },
    });
    expect(filterCalls).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'Обновить' }));
    expect(filterCalls).toBe(1);
  });
});
