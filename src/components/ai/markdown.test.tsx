import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Markdown } from './markdown';
import type { LinkRendererProps } from '../../lib/link';

function StubLink({ href, children }: LinkRendererProps) {
  return (
    <span data-testid="stub" data-href={href}>
      {children}
    </span>
  );
}

const paragraphProbe = vi.fn(({ children }: { children?: React.ReactNode }) => <p>{children}</p>);
const probeComponents = { p: paragraphProbe };

describe('Markdown', () => {
  it('renders headings, lists and tables', () => {
    const { container } = render(
      <Markdown>{'# Заголовок\n\n- один\n- два\n\n| a | b |\n| --- | --- |\n| 1 | 2 |'}</Markdown>
    );
    expect(container.querySelector('h1')?.textContent).toBe('Заголовок');
    expect(container.querySelectorAll('ul li')).toHaveLength(2);
    expect(container.querySelector('table th')?.textContent).toBe('a');
    expect(screen.getByRole('heading', { name: 'Заголовок' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('table')).toBeTruthy();
  });

  it('loads images lazily and without a referrer', () => {
    const { container } = render(<Markdown>![схема](https://go.dev/logo.png)</Markdown>);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('https://go.dev/logo.png');
    expect(img?.getAttribute('alt')).toBe('схема');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('decoding')).toBe('async');
    expect(img?.getAttribute('referrerpolicy')).toBe('no-referrer');
  });

  it('drops images with an unsafe source', () => {
    const { container } = render(<Markdown>![схема](javascript:alert(1))</Markdown>);
    expect(container.querySelector('img')).toBeNull();
  });

  it('drops images with a protocol-relative source', () => {
    const { container } = render(<Markdown>![схема](//evil.example/logo.png)</Markdown>);
    expect(container.querySelector('img')).toBeNull();
  });

  it('renders an unsafe link as plain text and never calls onLinkClick', () => {
    const onClick = vi.fn();
    render(<Markdown onLinkClick={onClick}>[опасно](javascript:alert(1))</Markdown>);

    const text = screen.getByText('опасно');
    expect(text.tagName).toBe('SPAN');
    expect(text.closest('a')).toBeNull();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('does not call onLinkClick when the link has no href', () => {
    const onClick = vi.fn();
    render(<Markdown onLinkClick={onClick}>[опасно]()</Markdown>);

    const text = screen.getByText('опасно');
    expect(text.tagName).toBe('SPAN');
    expect(text.closest('a')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders links through a custom link component', () => {
    render(<Markdown linkComponent={StubLink}>[документация](https://go.dev/)</Markdown>);
    const stub = screen.getByTestId('stub');
    expect(stub.getAttribute('data-href')).toBe('https://go.dev/');
    expect(stub.textContent).toBe('документация');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('never passes an empty href to the link component', () => {
    render(<Markdown linkComponent={StubLink}>[опасно](javascript:alert(1))</Markdown>);
    expect(screen.queryByTestId('stub')).toBeNull();
    expect(screen.getByText('опасно')).toBeTruthy();
  });

  it('calls onLinkClick and prevents the default navigation', () => {
    const onClick = vi.fn();
    render(<Markdown onLinkClick={onClick}>[документация](https://go.dev/)</Markdown>);
    fireEvent.click(screen.getByRole('link'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toBe('https://go.dev/');
    expect(onClick.mock.calls[0][1].defaultPrevented).toBe(true);
  });

  it('keeps the parsed tree when only the link callback identity changes', () => {
    paragraphProbe.mockClear();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(
      <Markdown components={probeComponents} onLinkClick={first}>
        Текст [ссылка](https://go.dev/)
      </Markdown>
    );
    const calls = paragraphProbe.mock.calls.length;

    rerender(
      <Markdown components={probeComponents} onLinkClick={second}>
        Текст [ссылка](https://go.dev/)
      </Markdown>
    );

    expect(paragraphProbe.mock.calls.length).toBe(calls);
    fireEvent.click(screen.getByRole('link'));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('opens in a new tab by default and keeps the target off for _self', () => {
    const { rerender } = render(<Markdown>[документация](https://go.dev/)</Markdown>);
    expect(screen.getByRole('link').getAttribute('target')).toBe('_blank');

    rerender(<Markdown linkTarget="_self">[документация](https://go.dev/)</Markdown>);
    expect(screen.getByRole('link').hasAttribute('target')).toBe(false);
  });

  it('lets consumer components win over the default link renderer', () => {
    render(
      <Markdown
        linkComponent={StubLink}
        components={{ a: ({ children }) => <b data-testid="own">{children}</b> }}
      >
        [документация](https://go.dev/)
      </Markdown>
    );
    expect(screen.getByTestId('own').textContent).toBe('документация');
    expect(screen.queryByTestId('stub')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
