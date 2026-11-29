import type { MouseEvent as ReactMouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { isExternalHref, linkProps } from './link';

describe('linkProps', () => {
  it('keeps a relative href in the same tab', () => {
    expect(linkProps('/docs/intro')).toEqual({ href: '/docs/intro' });
  });

  it('keeps a hash href in the same tab', () => {
    expect(linkProps('#anchor')).toEqual({ href: '#anchor' });
  });

  it('opens an absolute http(s) href in a new tab', () => {
    expect(linkProps('https://go.dev/')).toEqual({
      href: 'https://go.dev/',
      target: '_blank',
      rel: 'noreferrer noopener',
    });
  });

  it('takes the explicit external flag over the origin', () => {
    expect(linkProps('/docs', { external: true })).toEqual({
      href: '/docs',
      target: '_blank',
      rel: 'noreferrer noopener',
    });
    expect(linkProps('https://go.dev/', { external: false })).toEqual({ href: 'https://go.dev/' });
  });

  it('keeps mailto in the same tab', () => {
    expect(linkProps('mailto:support@juce.edu')).toEqual({ href: 'mailto:support@juce.edu' });
  });

  it.each(['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', '', '   '])(
    'drops the unsafe href %s',
    (href) => {
      expect(linkProps(href)).toBeUndefined();
    }
  );

  it('drops a href that is not given at all', () => {
    expect(linkProps(undefined)).toBeUndefined();
  });

  it('calls onClick once with the rendered href and without navigating', () => {
    const onClick = vi.fn();
    const props = linkProps('https://go.dev/doc', { onClick });
    const preventDefault = vi.fn();

    props?.onClick?.({ preventDefault } as unknown as ReactMouseEvent<HTMLAnchorElement>);

    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toBe('https://go.dev/doc');
    expect(props?.href).toBe('https://go.dev/doc');
  });
});

describe('isExternalHref', () => {
  it('treats every absolute http(s) href as external, so SSR and the client agree', () => {
    expect(isExternalHref('https://go.dev/')).toBe(true);
    expect(isExternalHref('http://example.com/a')).toBe(true);
    expect(isExternalHref(`${window.location.origin}/docs`)).toBe(true);
    expect(isExternalHref('/docs')).toBe(false);
    expect(isExternalHref('#anchor')).toBe(false);
    expect(isExternalHref('mailto:support@juce.edu')).toBe(false);
    expect(isExternalHref('javascript:alert(1)')).toBe(false);
  });
});
