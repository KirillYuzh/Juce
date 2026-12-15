import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  InlineCitation,
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardTrigger,
  InlineCitationSource,
} from './inline-citation';

describe('InlineCitationSource', () => {
  it('renders the description', () => {
    render(
      <InlineCitationSource url="https://go.dev/" title="go.dev" description="Документация по Go" />
    );
    expect(screen.getByText('Документация по Go')).toBeTruthy();
  });

  it('renders a custom icon', () => {
    render(
      <InlineCitationSource
        url="https://go.dev/"
        title="go.dev"
        icon={<span data-testid="star">★</span>}
      />
    );
    expect(screen.getByTestId('star')).toBeTruthy();
  });

  it('keeps internal href links in the same tab', () => {
    render(<InlineCitationSource url="https://go.dev/" title="go.dev" href="/docs/go" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/docs/go');
    expect(link.hasAttribute('target')).toBe(false);
  });

  it('opens an absolute url in a new tab and says so, without needing a missing prop', () => {
    render(<InlineCitationSource url="https://example.com/doc" title="go.dev" />);
    const link = screen.getByRole('link', { name: /go\.dev/ });
    expect(link.getAttribute('href')).toBe('https://example.com/doc');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer noopener');
  });

  it('закрывает карточку по Escape, когда фокус на внутренней кнопке', () => {
    render(
      <InlineCitation>
        <InlineCitationCard>
          <InlineCitationCardTrigger sources={[{ url: 'https://arxiv.org/' }]} />
          <InlineCitationCardBody>
            <InlineCitationSource url="https://go.dev/" title="go.dev" />
          </InlineCitationCardBody>
        </InlineCitationCard>
      </InlineCitation>
    );
    const trigger = screen.getByRole('button', { name: 'arxiv.org' });

    act(() => {
      trigger.focus();
    });
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.keyDown(trigger, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('renders a button when onOpen is given and calls it', () => {
    const onOpen = vi.fn();
    render(<InlineCitationSource url="https://go.dev/" title="go.dev" onOpen={onOpen} />);
    expect(screen.queryByRole('link')).toBeNull();
    fireEvent.click(screen.getByRole('button'));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0][0].url).toBe('https://go.dev/');
  });

  it('puts extra trigger attributes on the interactive button', () => {
    render(
      <InlineCitationCard>
        <InlineCitationCardTrigger data-testid="cite" sources={[{ url: 'https://go.dev/' }]} />
      </InlineCitationCard>
    );

    expect(screen.getByTestId('cite').tagName).toBe('BUTTON');
    expect(
      document
        .querySelector('[data-slot="inline-citation-card-trigger"]')
        ?.hasAttribute('data-testid')
    ).toBe(false);
  });
});
