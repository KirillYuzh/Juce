import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Sources } from './Sources';
import type { LinkRendererProps } from '../../lib/link';

function StubLink({ href, children }: LinkRendererProps) {
  return (
    <span data-testid="stub" data-href={href}>
      {children}
    </span>
  );
}

describe('Sources', () => {
  it('renders the description under the title', () => {
    render(
      <Sources
        defaultOpen
        sources={[{ url: 'https://go.dev/', title: 'go.dev', description: 'Документация по Go' }]}
      />
    );
    expect(screen.getByText('Документация по Go')).toBeTruthy();
  });

  it('renders a custom icon instead of the globe', () => {
    render(
      <Sources
        defaultOpen
        sources={[
          { url: 'https://go.dev/', title: 'go.dev', icon: <span data-testid="star">★</span> },
        ]}
      />
    );
    expect(screen.getByTestId('star')).toBeTruthy();
  });

  it('keeps internal href links in the same tab', () => {
    render(
      <Sources
        defaultOpen
        sources={[{ url: 'https://go.dev/', title: 'go.dev', href: '/docs/go' }]}
      />
    );
    const link = screen.getByRole('link', { name: 'go.dev' });
    expect(link.getAttribute('href')).toBe('/docs/go');
    expect(link.hasAttribute('target')).toBe(false);
  });

  it('treats an absolute http(s) href as external by the data, not by a missing prop', () => {
    render(
      <Sources
        defaultOpen
        sources={[{ url: 'https://go.dev/', title: 'go.dev', href: 'https://example.com/doc' }]}
      />
    );
    const link = screen.getByRole('link', { name: /go\.dev/ });
    expect(link.getAttribute('href')).toBe('https://example.com/doc');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer noopener');
  });

  it('opens an absolute url in a new tab and says so', () => {
    render(<Sources defaultOpen sources={[{ url: 'https://go.dev/', title: 'go.dev' }]} />);
    const link = screen.getByRole('link', { name: /go\.dev/ });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer noopener');
    expect(link.textContent).toContain('(открывается в новой вкладке)');
  });

  it('does not announce a new tab for the onOpen button', () => {
    render(
      <Sources
        defaultOpen
        sources={[{ url: 'https://go.dev/', title: 'go.dev', onOpen: vi.fn() }]}
      />
    );
    const button = screen.getByRole('button', { name: 'go.dev' });
    expect(button.textContent).not.toContain('(открывается в новой вкладке)');
  });

  it('drops an unsafe explicit href and keeps the plain text', () => {
    render(
      <Sources
        defaultOpen
        sources={[{ url: 'https://go.dev/', title: 'go.dev', href: 'javascript:alert(1)' }]}
      />
    );
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('go.dev')).toBeTruthy();
  });

  it('keeps an interactive description out of the source link', () => {
    render(
      <Sources
        defaultOpen
        sources={[
          {
            url: 'https://go.dev/',
            title: 'go.dev',
            description: <button type="button">Подробнее</button>,
          },
        ]}
      />
    );
    const inner = screen.getByRole('button', { name: 'Подробнее' });
    expect(inner.parentElement?.closest('button, a')).toBeNull();
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://go.dev/');
  });

  it('keeps an interactive description out of the source button', () => {
    const onOpen = vi.fn();
    render(
      <Sources
        defaultOpen
        sources={[
          {
            url: 'https://go.dev/',
            title: 'go.dev',
            description: <button type="button">Подробнее</button>,
            onOpen,
          },
        ]}
      />
    );
    const inner = screen.getByRole('button', { name: 'Подробнее' });
    expect(inner.parentElement?.closest('button, a')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'go.dev' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('renders a button when onOpen is given and calls it', () => {
    const onOpen = vi.fn();
    render(<Sources defaultOpen sources={[{ url: 'https://go.dev/', title: 'go.dev', onOpen }]} />);
    expect(screen.queryByRole('link')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'go.dev' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0][0].url).toBe('https://go.dev/');
  });

  it('uses the link component for external links', () => {
    render(
      <Sources
        defaultOpen
        linkComponent={StubLink}
        sources={[{ url: 'https://go.dev/', title: 'go.dev' }]}
      />
    );
    expect(screen.getByTestId('stub').getAttribute('data-href')).toBe('https://go.dev/');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('deduplicates sources by url', () => {
    render(
      <Sources
        defaultOpen
        sources={[
          { url: 'https://go.dev/', title: 'go.dev' },
          { url: 'https://go.dev/', title: 'go.dev' },
          { url: 'https://dev.java/', title: 'dev.java' },
        ]}
      />
    );
    expect(screen.getByText('Использовано 2 источника')).toBeTruthy();
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('renders an unsafe source without a link', () => {
    render(<Sources defaultOpen sources={[{ url: 'javascript:alert(1)', title: 'Ловушка' }]} />);
    expect(screen.getByText('Ловушка')).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
