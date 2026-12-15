import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Logo } from '../ui/logo';
import { Icon } from '../ui/icon';
import { Button } from '../ui/button';
import { IconButton } from '../ui/icon-button';
import { Text } from '../ui/text';
import type { NavItem } from '../../data/home';
import { cn } from '../../lib/cn';
import { linkProps } from '../../lib/link';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';
import { lockScroll } from '../../lib/scroll-lock';
import { FOCUSABLE } from '../../lib/focus';

export interface HeaderProps {
  nav: NavItem[];
  loginLabel?: string;
  loginHref?: string;
  homeHref?: string;
  brand?: string;
  onSearch?: () => void;
  className?: string;
}

function isMousePointer(event: ReactPointerEvent): boolean {
  return event.pointerType === 'mouse';
}

const LOGO_CLASS = 'flex flex-none items-center [&_svg]:h-8';
const NAV_LINK_CLASS =
  'inline-flex cursor-pointer items-center gap-1 rounded-xs border-0 bg-transparent px-3 py-2 whitespace-nowrap text-foreground transition-colors duration-fast hover:bg-gray-100 focus-visible:focus-outline';
const DROPDOWN_LINK_CLASS =
  'rounded-control px-4 py-2.5 text-foreground transition-colors duration-fast hover:bg-option-hover';
const LOGIN_CLASS =
  'inline-flex items-center gap-2 rounded-control px-3 py-2 whitespace-nowrap text-foreground transition-colors duration-fast hover:bg-gray-100';
const MOBILE_NAV_LINK_CLASS = 'border-b border-border px-0 py-4';

function focusableItems(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
}

function focusFirstLink(panel: HTMLDivElement | null) {
  if (!panel) return;
  const link = panel.querySelector<HTMLElement>('a[href]');
  (link ?? panel).focus();
}

function DesktopNavItem({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusFirstOnOpen = useRef(false);
  const hoverOpened = useRef(false);
  const panelId = `nav-panel-${useDomId()}`;
  const hasChildren = Boolean(item.children);
  const triggerAnchor = item.children || !item.href ? undefined : linkProps(item.href);

  useEffect(() => {
    if (!open || !focusFirstOnOpen.current) return;
    focusFirstOnOpen.current = false;
    focusFirstLink(panelRef.current);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  return (
    <div
      ref={rootRef}
      data-slot="header-nav-item"
      className="relative after:absolute after:top-full after:inset-x-0 after:h-2 after:content-['']"
      onBlur={(event) => {
        if (!hasChildren) return;
        if (
          event.relatedTarget instanceof Node &&
          event.currentTarget.contains(event.relatedTarget)
        ) {
          return;
        }
        setOpen(false);
      }}
      onPointerEnter={(event) => {
        if (!hasChildren || !isMousePointer(event) || open) return;
        hoverOpened.current = true;
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (!hasChildren || !isMousePointer(event)) return;
        hoverOpened.current = false;
        if (event.currentTarget.contains(document.activeElement)) return;
        setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!hasChildren) return;
        if (event.key === 'Escape') {
          if (!open) return;
          event.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
          return;
        }
        if (event.target !== triggerRef.current) return;
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (open) {
            focusFirstLink(panelRef.current);
          } else {
            focusFirstOnOpen.current = true;
            setOpen(true);
          }
        }
      }}
    >
      {item.children ? (
        <Button
          ref={(node) => {
            triggerRef.current = node;
          }}
          variant="ghost"
          size="auto"
          data-slot="header-nav-link"
          className={NAV_LINK_CLASS}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => {
            if (!open) {
              hoverOpened.current = false;
              setOpen(true);
              return;
            }
            if (hoverOpened.current) {
              hoverOpened.current = false;
              return;
            }
            setOpen(false);
          }}
        >
          <Text as="span" size="m">
            {item.title}
          </Text>
        </Button>
      ) : triggerAnchor ? (
        <a
          ref={(node) => {
            triggerRef.current = node;
          }}
          data-slot="header-nav-link"
          className={NAV_LINK_CLASS}
          {...triggerAnchor}
        >
          <Text as="span" size="m">
            {item.title}
          </Text>
        </a>
      ) : (
        <span
          ref={(node) => {
            triggerRef.current = node;
          }}
          data-slot="header-nav-link"
          className={NAV_LINK_CLASS}
        >
          <Text as="span" size="m">
            {item.title}
          </Text>
        </span>
      )}
      {item.children && open && (
        <div
          className="before:absolute before:inset-x-0 before:-top-2 before:h-2 before:content-[''] absolute top-full left-0 z-[210] mt-2 grid min-w-[420px] grid-cols-[repeat(2,minmax(180px,1fr))] gap-1 rounded-popover bg-gray-100 p-1 shadow-popover"
          id={panelId}
          ref={panelRef}
          data-slot="header-dropdown"
          tabIndex={-1}
        >
          {item.children.map((child) => {
            const anchor = linkProps(child.href);
            return anchor ? (
              <a
                className={DROPDOWN_LINK_CLASS}
                data-slot="header-dropdown-link"
                key={child.title}
                {...anchor}
              >
                <Text as="span" size="m">
                  {child.title}
                </Text>
              </a>
            ) : (
              <span
                className={DROPDOWN_LINK_CLASS}
                data-slot="header-dropdown-link"
                key={child.title}
              >
                <Text as="span" size="m">
                  {child.title}
                </Text>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Header({
  nav,
  loginLabel,
  loginHref = '#',
  homeHref = '#',
  brand,
  onSearch,
  className,
}: HeaderProps) {
  const labels = useLabels();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = `mobile-menu-${useDomId()}`;
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      menuRef.current?.querySelector<HTMLElement>('a[href], button')?.focus();
    } else if (wasOpen.current) {
      burgerRef.current?.focus();
    }
    wasOpen.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    return lockScroll();
  }, [menuOpen]);

  const resolvedBrand = brand ?? labels.logo;
  const label = loginLabel ?? labels.login;
  const logoLabel = resolvedBrand ? `${resolvedBrand} — ${labels.logoHome}` : labels.logoHome;
  const logoAnchor = linkProps(homeHref);
  const loginAnchor = linkProps(loginHref);

  return (
    <header
      data-slot="header"
      className={cn(
        'sticky top-0 z-[200] bg-background',
        scrolled &&
          "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border after:content-['']",
        className
      )}
    >
      <div
        data-slot="header-inner"
        className="tb-container flex h-(--tb-header-height) items-center gap-4 max-lg:justify-between"
      >
        {logoAnchor ? (
          <a data-slot="header-logo" className={LOGO_CLASS} {...logoAnchor} aria-label={logoLabel}>
            <Logo label={resolvedBrand} />
          </a>
        ) : (
          <span data-slot="header-logo" className={LOGO_CLASS}>
            <Logo label={resolvedBrand} />
          </span>
        )}

        <nav
          data-slot="header-nav"
          className="flex min-w-0 flex-1 items-center gap-1 max-lg:hidden"
          aria-label={labels.mainNav}
        >
          {nav.map((item) => (
            <DesktopNavItem item={item} key={item.title} />
          ))}
        </nav>

        <div
          data-slot="header-actions"
          className="flex flex-none items-center gap-2 max-lg:ml-auto"
        >
          <div data-slot="header-desktop-actions" className="flex items-center gap-2 max-lg:hidden">
            {onSearch && (
              <IconButton icon="search" label={labels.search} variant="plain" onClick={onSearch} />
            )}
            {loginAnchor ? (
              <a data-slot="header-login" className={LOGIN_CLASS} {...loginAnchor}>
                <Icon name="user" size={24} />
                <Text as="span" size="m">
                  {label}
                </Text>
              </a>
            ) : (
              <span data-slot="header-login" className={LOGIN_CLASS}>
                <Icon name="user" size={24} />
                <Text as="span" size="m">
                  {label}
                </Text>
              </span>
            )}
          </div>

          <div data-slot="header-mobile-actions" className="hidden items-center gap-2 max-lg:flex">
            <Button variant="secondary" size="m" href={loginHref}>
              {label}
            </Button>
            {onSearch && (
              <IconButton icon="search" label={labels.search} size="s" onClick={onSearch} />
            )}
            <IconButton
              ref={burgerRef}
              icon={menuOpen ? 'close' : 'menu'}
              label={menuOpen ? labels.closeMenu : labels.openMenu}
              size="s"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? menuId : undefined}
              onClick={() => setMenuOpen((open) => !open)}
            />
          </div>
        </div>
      </div>

      {menuOpen && (
        <div
          data-slot="header-mobile-menu"
          className="fixed inset-x-0 top-(--tb-header-height) bottom-0 z-[199] flex flex-col overflow-y-auto bg-background pt-2 pb-10"
          id={menuId}
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label={labels.mobileNav}
          onKeyDown={(event) => {
            if (event.key !== 'Tab') return;
            const items = focusableItems(menuRef.current);
            const first = items[0];
            const last = items[items.length - 1];
            if (!first || !last) return;
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
              return;
            }
            if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }}
        >
          <div className="tb-container">
            <nav aria-label={labels.mobileNav}>
              {nav.map((item) => {
                const itemAnchor = item.children || !item.href ? undefined : linkProps(item.href);
                return (
                  <div key={item.title}>
                    {item.children ? (
                      <>
                        <div data-slot="header-mobile-link" className={MOBILE_NAV_LINK_CLASS}>
                          <Text as="span" size="m" weight="semibold">
                            {item.title}
                          </Text>
                        </div>
                        <ul aria-label={labels.subnav(item.title)}>
                          {item.children.map((child) => {
                            const anchor = linkProps(child.href);
                            return (
                              <li key={child.title}>
                                {anchor ? (
                                  <a
                                    data-slot="header-mobile-link"
                                    className={MOBILE_NAV_LINK_CLASS}
                                    {...anchor}
                                    onClick={() => setMenuOpen(false)}
                                  >
                                    <Text as="span" size="s">
                                      {child.title}
                                    </Text>
                                  </a>
                                ) : (
                                  <span
                                    data-slot="header-mobile-link"
                                    className={MOBILE_NAV_LINK_CLASS}
                                  >
                                    <Text as="span" size="s">
                                      {child.title}
                                    </Text>
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    ) : itemAnchor ? (
                      <a
                        data-slot="header-mobile-link"
                        className={MOBILE_NAV_LINK_CLASS}
                        {...itemAnchor}
                        onClick={() => setMenuOpen(false)}
                      >
                        <Text as="span" size="m" weight="semibold">
                          {item.title}
                        </Text>
                      </a>
                    ) : (
                      <span data-slot="header-mobile-link" className={MOBILE_NAV_LINK_CLASS}>
                        <Text as="span" size="m" weight="semibold">
                          {item.title}
                        </Text>
                      </span>
                    )}
                  </div>
                );
              })}
            </nav>
            <div data-slot="header-mobile-footer" className="flex flex-col gap-3 pt-6">
              <Button
                variant="primary"
                size="m"
                href={loginHref}
                fullWidth
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
