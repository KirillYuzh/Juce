import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Accordion, Tabs } from './Navigation';

const items = [
  { id: 'java', label: 'Java', content: 'Первый раздел' },
  { id: 'go', label: 'Go', content: 'Второй раздел' },
  { id: 'math', label: 'Математика', content: 'Третий раздел' },
];

describe('Tabs', () => {
  it('renders the underline variant on the tablist', () => {
    render(<Tabs variant="underline" items={items} label="Разделы" />);

    expect(screen.getByRole('tablist').getAttribute('data-variant')).toBe('underline');
  });

  it('переключает табы стрелками и синхронизирует панель', () => {
    render(<Tabs items={items} defaultValue="java" label="Разделы" />);
    const [first, second, third] = screen.getAllByRole('tab');

    expect(first.getAttribute('tabindex')).toBe('0');
    expect(second.getAttribute('tabindex')).toBe('-1');

    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });

    expect(document.activeElement).toBe(second);
    expect(second.getAttribute('aria-selected')).toBe('true');
    expect(first.getAttribute('tabindex')).toBe('-1');

    const panel = screen.getByRole('tabpanel');
    expect(panel.textContent).toBe('Второй раздел');
    expect(panel.getAttribute('aria-labelledby')).toBe(second.id);
    expect(second.getAttribute('aria-controls')).toBe(panel.id);

    fireEvent.keyDown(second, { key: 'End' });
    expect(document.activeElement).toBe(third);
    fireEvent.keyDown(third, { key: 'Home' });
    expect(document.activeElement).toBe(first);
  });

  it('переводит фокус с последнего таба на первый', () => {
    render(<Tabs items={items} defaultValue="java" label="Разделы" />);
    const [first, second, third] = screen.getAllByRole('tab');

    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(third);

    fireEvent.keyDown(third, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(first);
    expect(first.getAttribute('aria-selected')).toBe('true');
  });

  it('не выбирает вкладку, если controlled value отсутствует в items', () => {
    const onChange = vi.fn();
    render(<Tabs items={items} value="ghost" onChange={onChange} label="Разделы" />);

    const tabs = screen.getAllByRole('tab');
    expect(tabs.every((tab) => tab.getAttribute('aria-selected') === 'false')).toBe(true);
    expect(screen.queryByRole('tabpanel')).toBeNull();
    expect(tabs.filter((tab) => tab.tabIndex === 0)).toHaveLength(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('выбирает первый таб стрелкой, когда активного таба нет', () => {
    render(<Tabs items={items} defaultValue="ghost" label="Разделы" />);
    const [first] = screen.getAllByRole('tab');

    expect(first.getAttribute('aria-selected')).toBe('false');
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });

    expect(first.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('Первый раздел');
  });

  it('выбирает последний таб стрелкой назад, когда активного таба нет', () => {
    render(<Tabs items={items} defaultValue="ghost" label="Разделы" />);
    const [first, , third] = screen.getAllByRole('tab');

    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowLeft' });

    expect(third.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('Третий раздел');
  });
});

const accordionItems = [
  { id: 'a', title: 'Первый', content: 'Тело A' },
  { id: 'b', title: 'Второй', content: 'Тело B' },
];

describe('Accordion', () => {
  it('не меняет controlled openId без onOpenChange', () => {
    render(<Accordion items={accordionItems} openId="a" />);
    const [first, second] = screen.getAllByRole('button');

    expect(first.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(second);

    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('false');
  });

  it('multiple раскрывает два пункта одновременно', () => {
    render(<Accordion items={accordionItems} multiple />);
    const [first, second] = screen.getAllByRole('button');

    fireEvent.click(first);
    fireEvent.click(second);

    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('true');
  });

  it('defaultOpenIds раскрывает несколько пунктов без multiple', () => {
    render(<Accordion items={accordionItems} defaultOpenIds={['a', 'b']} />);

    screen.getAllByRole('button').forEach((trigger) => {
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
    });
  });
});
