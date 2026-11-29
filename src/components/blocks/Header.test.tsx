import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Header } from './Header';
import { homeNav } from '../../data/home';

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
});
