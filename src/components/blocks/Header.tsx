import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import styles from './Header.module.css';
import { Logo } from '../ui/Display';
import { Icon } from '../ui/Icon';
import { Button, IconButton } from '../ui/Button';
import { Text } from '../ui/Typography';
import type { NavItem } from '../../data/home';
import { cx } from '../../lib/cx';
import { linkProps } from '../../lib/link';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';
import { lockScroll } from '../../lib/scroll-lock';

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

const FOCUSABLE = 'a[href], button:not([disabled])';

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
      className={styles.navItem}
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
        <button
          ref={(node) => {
            triggerRef.current = node;
          }}
          type="button"
          className={styles.navLink}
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
        </button>
      ) : triggerAnchor ? (
        <a
          ref={(node) => {
            triggerRef.current = node;
          }}
          className={styles.navLink}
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
          className={styles.navLink}
        >
          <Text as="span" size="m">
            {item.title}
          </Text>
        </span>
      )}
      {item.children && open && (
        <div className={styles.dropdown} id={panelId} ref={panelRef} tabIndex={-1}>
          {item.children.map((child) => {
            const anchor = linkProps(child.href);
            return anchor ? (
              <a className={styles.dropdownLink} key={child.title} {...anchor}>
                <Text as="span" size="m">
                  {child.title}
                </Text>
              </a>
            ) : (
              <span className={styles.dropdownLink} key={child.title}>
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
  brand = 'Джус',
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

  const label = loginLabel ?? 'Личный кабинет';
  const logoLabel = brand ? `${brand} — ${labels.logoHome}` : labels.logoHome;
  const logoAnchor = linkProps(homeHref);
  const loginAnchor = linkProps(loginHref);

  return (
    <header className={cx(styles.header, scrolled && styles.scrolled, className)}>
      <div className={cx('tb-container', styles.inner)}>
        {logoAnchor ? (
          <a className={styles.logo} {...logoAnchor} aria-label={logoLabel}>
            <Logo label={brand} />
          </a>
        ) : (
          <span className={styles.logo}>
            <Logo label={brand} />
          </span>
        )}

        <nav className={styles.nav} aria-label={labels.mainNav}>
          {nav.map((item) => (
            <DesktopNavItem item={item} key={item.title} />
          ))}
        </nav>

        <div className={styles.actions}>
          <div className={styles.desktopActions}>
            {onSearch && (
              <IconButton icon="search" label={labels.search} variant="plain" onClick={onSearch} />
            )}
            {loginAnchor ? (
              <a className={styles.login} {...loginAnchor}>
                <Icon name="user" size={24} />
                <Text as="span" size="m">
                  {label}
                </Text>
              </a>
            ) : (
              <span className={styles.login}>
                <Icon name="user" size={24} />
                <Text as="span" size="m">
                  {label}
                </Text>
              </span>
            )}
          </div>

          <div className={styles.mobileActions}>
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
          className={styles.mobileMenu}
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
                        <div className={styles.mobileNavLink}>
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
                                    className={styles.mobileNavLink}
                                    {...anchor}
                                    onClick={() => setMenuOpen(false)}
                                  >
                                    <Text as="span" size="s">
                                      {child.title}
                                    </Text>
                                  </a>
                                ) : (
                                  <span className={styles.mobileNavLink}>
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
                        className={styles.mobileNavLink}
                        {...itemAnchor}
                        onClick={() => setMenuOpen(false)}
                      >
                        <Text as="span" size="m" weight="semibold">
                          {item.title}
                        </Text>
                      </a>
                    ) : (
                      <span className={styles.mobileNavLink}>
                        <Text as="span" size="m" weight="semibold">
                          {item.title}
                        </Text>
                      </span>
                    )}
                  </div>
                );
              })}
            </nav>
            <div className={styles.mobileMenuFooter}>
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
