import { describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Header } from './Header';
import { homeNav, type NavItem } from '../../data/home';

describe('Header', () => {
  it('gives every mobile menu its own id', () => {
    render(
      <>
        <Header nav={homeNav} />
        <Header nav={homeNav} />
      </>
    );

    const buttons = screen.getAllByLabelText('Открыть меню');
    buttons.forEach((button) => fireEvent.click(button));
    const ids = buttons.map((button) => button.getAttribute('aria-controls'));
    expect(ids[0]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);
    expect(document.getElementById(ids[0] as string)).toBeTruthy();
  });

  it('renders nested links in the mobile menu', () => {
    render(<Header nav={homeNav} />);
    fireEvent.click(screen.getByLabelText('Открыть меню'));

    const menu = screen.getByRole('navigation', { name: 'Мобильное меню' });
    expect(within(menu).getByText('Ассистент Джупсик')).toBeTruthy();
    expect(within(menu).getByText('Java-разработчикам')).toBeTruthy();

    fireEvent.click(within(menu).getByText('Статьи'));
    expect(screen.queryByRole('navigation', { name: 'Мобильное меню' })).toBeNull();
  });

  it('keeps href only on nav items without children', () => {
    for (const item of homeNav) {
      if (item.children) {
        expect(item.href).toBeUndefined();
      } else {
        expect(typeof item.href).toBe('string');
      }
    }
  });

  it('renders a parent nav item as a label, not a dead link, in the mobile menu', () => {
    const nav: NavItem[] = [
      { title: 'Раздел', children: [{ title: 'Дочерний', href: '#/child' }] },
      { title: 'Новости', href: '#/news' },
    ];
    render(<Header nav={nav} />);
    fireEvent.click(screen.getByLabelText('Открыть меню'));

    const menu = screen.getByRole('navigation', { name: 'Мобильное меню' });
    expect(within(menu).queryByRole('link', { name: 'Раздел' })).toBeNull();
    expect(within(menu).getByText('Раздел').closest('a')).toBeNull();

    const hrefs = within(menu)
      .queryAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['#/child', '#/news']);
  });

  it('keeps a plain link for a nav item without children', () => {
    render(<Header nav={[{ title: 'Новости', href: '#/news' }]} />);
    const link = screen.getByRole('link', { name: 'Новости' });

    expect(link.getAttribute('href')).toBe('#/news');
    expect(link.getAttribute('aria-expanded')).toBeNull();
    expect(link.getAttribute('aria-controls')).toBeNull();
  });

  it('uses a button with aria-expanded and aria-controls for a nav item with children', () => {
    render(<Header nav={homeNav} />);
    const trigger = screen.getByRole('button', { name: 'Платформа' });

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBeNull();

    fireEvent.click(trigger);

    const panelId = trigger.getAttribute('aria-controls');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panelId).toBeTruthy();
    expect(document.getElementById(panelId as string)?.getAttribute('id')).toBe(panelId);
  });

  it('toggles the desktop submenu on click', () => {
    render(<Header nav={homeNav} />);
    const trigger = screen.getByRole('button', { name: 'Платформа' });

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('link', { name: 'Ассистент Джупсик' })).toBeTruthy();

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Ассистент Джупсик' })).toBeNull();
  });

  it('opens the desktop submenu on mouse pointer enter and ignores touch', () => {
    render(<Header nav={homeNav} />);
    const trigger = screen.getByRole('button', { name: 'Платформа' });
    const item = trigger.parentElement as HTMLElement;

    fireEvent.pointerEnter(item, { pointerType: 'touch' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fireEvent.pointerEnter(item, { pointerType: 'mouse' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps the submenu open when a click follows hover', () => {
    render(<Header nav={homeNav} />);
    const trigger = screen.getByRole('button', { name: 'Платформа' });
    const item = trigger.parentElement as HTMLElement;

    fireEvent.pointerEnter(item, { pointerType: 'mouse' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the desktop submenu on an outside pointer press', () => {
    render(<Header nav={homeNav} />);
    const trigger = screen.getByRole('button', { name: 'Платформа' });

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    fireEvent.pointerDown(document.body);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('reflects the desktop dropdown state and closes it on Escape', () => {
    render(<Header nav={homeNav} />);
    const trigger = screen.getByRole('button', { name: 'Платформа' });

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBeNull();

    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement?.textContent).toBe('Ассистент Джупсик');

    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('moves focus into the mobile menu and back to the toggle', () => {
    render(<Header nav={homeNav} />);
    const toggle = screen.getByLabelText('Открыть меню');

    fireEvent.click(toggle);
    const menu = screen.getByRole('navigation', { name: 'Мобильное меню' });
    expect(menu.contains(document.activeElement)).toBe(true);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: 'Мобильное меню' })).toBeNull();
    expect(document.activeElement).toBe(toggle);
  });

  it('drops the anchor for an unsafe home href', () => {
    render(<Header nav={[]} homeHref="javascript:alert(1)" />);

    const logo = screen.getByText('Джус');
    expect(logo.closest('a')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Джус' })).toBeNull();
  });

  it('drops the anchor for an unsafe login href without double sanitizing the Button', () => {
    render(<Header nav={[]} loginHref="javascript:alert(1)" />);

    for (const node of screen.getAllByText('Личный кабинет')) {
      expect(node.closest('a')).toBeNull();
    }
    expect(screen.queryByRole('link', { name: 'Личный кабинет' })).toBeNull();

    const buttons = screen.getAllByRole('button', { name: 'Личный кабинет' });
    expect(buttons.length).toBeGreaterThan(0);
    expect(buttons.every((button) => button.hasAttribute('disabled'))).toBe(true);
  });

  it('drops the anchor for an unsafe child href in the desktop submenu', () => {
    const nav: NavItem[] = [
      {
        title: 'Раздел',
        children: [
          { title: 'Опасный', href: 'javascript:alert(1)' },
          { title: 'Безопасный', href: '#/ok' },
        ],
      },
    ];
    render(<Header nav={nav} />);
    fireEvent.click(screen.getByRole('button', { name: 'Раздел' }));

    const child = screen.getByText('Опасный');
    expect(child.closest('a')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Опасный' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Безопасный' }).getAttribute('href')).toBe('#/ok');
  });

  it('drops the anchor for an unsafe nav href in the mobile menu', () => {
    render(<Header nav={[{ title: 'Опасный', href: 'javascript:alert(1)' }]} />);
    fireEvent.click(screen.getByLabelText('Открыть меню'));

    const menu = screen.getByRole('navigation', { name: 'Мобильное меню' });
    expect(within(menu).queryByRole('link', { name: 'Опасный' })).toBeNull();
    expect(within(menu).getByText('Опасный').closest('a')).toBeNull();
  });

  it('closes the mobile menu from the login button without dropping its href', () => {
    render(<Header nav={homeNav} />);
    fireEvent.click(screen.getByLabelText('Открыть меню'));

    const menu = screen.getByRole('dialog', { name: 'Мобильное меню' });
    const login = within(menu).getByRole('link', { name: 'Личный кабинет' });
    expect(login.getAttribute('href')).toBe('#');

    fireEvent.click(login);
    expect(screen.queryByRole('dialog', { name: 'Мобильное меню' })).toBeNull();
  });

  it('closes the mobile menu when the viewport switches to desktop', () => {
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
        listeners.add(listener);
      },
      removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
        listeners.delete(listener);
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    try {
      render(<Header nav={homeNav} />);
      fireEvent.click(screen.getByLabelText('Открыть меню'));
      expect(screen.getByRole('navigation', { name: 'Мобильное меню' })).toBeTruthy();

      act(() => {
        const event = { matches: true } as MediaQueryListEvent;
        listeners.forEach((listener) => listener(event));
      });

      expect(screen.queryByRole('navigation', { name: 'Мобильное меню' })).toBeNull();
    } finally {
      window.matchMedia = original;
    }
  });

  it('exposes the mobile menu as a modal dialog and locks page scroll', () => {
    render(<Header nav={homeNav} />);
    fireEvent.click(screen.getByLabelText('Открыть меню'));

    const dialog = screen.getByRole('dialog', { name: 'Мобильное меню' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.body.style.overflow).toBe('');
  });

  it('cycles Tab focus inside the mobile menu', () => {
    render(<Header nav={homeNav} />);
    fireEvent.click(screen.getByLabelText('Открыть меню'));

    const dialog = screen.getByRole('dialog', { name: 'Мобильное меню' });
    const items = Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
    );
    const first = items[0] as HTMLElement;
    const last = items[items.length - 1] as HTMLElement;

    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(document.activeElement).toBe(first);

    first.focus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('names the logo link with the home label', () => {
    render(<Header nav={[]} />);

    const logo = screen.getByRole('link', { name: 'Джус — На главную' });
    expect(logo.getAttribute('aria-label')).toBe('Джус — На главную');
  });
});
