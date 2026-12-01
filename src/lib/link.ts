import type { MouseEvent, ReactNode, AnchorHTMLAttributes, ComponentType } from 'react';
import { safeHref } from './url';

export { safeHref };

export interface LinkRendererProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children?: ReactNode;
}

export type LinkRenderer = ComponentType<LinkRendererProps>;

export interface LinkOptions {
  /** Forces the new-tab treatment; by default it is derived from the href origin. */
  external?: boolean;
  onClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface LinkAttributes {
  href: string;
  target?: '_blank';
  rel?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const NEW_TAB_REL = 'noreferrer noopener';

const ANCHOR_ONLY_PROPS = new Set([
  'href',
  'target',
  'rel',
  'download',
  'ping',
  'referrerPolicy',
  'hrefLang',
  'type',
  'onClick',
]);

/** Drops anchor-only props so a rejected href can fall back to a non-link element. */
export function withoutAnchorProps(props: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(props).filter(([key]) => !ANCHOR_ONLY_PROPS.has(key)));
}

/** True for absolute http(s) urls: the same answer on the server and in the browser. */
export function isExternalHref(href: string): boolean {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    new URL(href);
  } catch {
    return false;
  }
  return true;
}

/**
 * Anchor props for a href, or undefined when the href is not safe to render.
 * External links open in a new tab; onClick receives the same href that the anchor gets.
 */
export function linkProps(
  href: string | undefined,
  { external, onClick }: LinkOptions = {}
): LinkAttributes | undefined {
  if (href === undefined) return undefined;

  const safe = safeHref(href);
  if (safe === undefined) return undefined;

  const props: LinkAttributes = { href: safe };
  if (external ?? isExternalHref(safe)) {
    props.target = '_blank';
    props.rel = NEW_TAB_REL;
  }
  if (onClick) {
    props.onClick = (event) => {
      event.preventDefault();
      onClick(safe, event);
    };
  }
  return props;
}
