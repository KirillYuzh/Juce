import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import styles from './Header.module.css';
import { Logo } from '../ui/Display';
import { Icon } from '../ui/Icon';
import { Button, IconButton } from '../ui/Button';
import type { NavItem } from '../../data/home';
import { cx } from '../../lib/cx';
import { useDomId } from '../../lib/use-id';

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

function focusFirstLink(panel: HTMLDivElement | null) {
  panel?.querySelector<HTMLElement>('a[href]')?.focus();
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
      {hasChildren ? (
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
          {item.title}
        </button>
      ) : (
        <a
          ref={(node) => {
            triggerRef.current = node;
          }}
          className={styles.navLink}
          href={item.href}
        >
          {item.title}
        </a>
      )}
      {item.children && open && (
        <div className={styles.dropdown} id={panelId} ref={panelRef}>
          {item.children.map((child) => (
            <a className={styles.dropdownLink} key={child.title} href={child.href}>
              {child.title}
            </a>
          ))}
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

  const label = loginLabel ?? 'Личный кабинет';

  return (
    <header className={cx(styles.header, scrolled && styles.scrolled, className)}>
      <div className={cx('tb-container', styles.inner)}>
        <a className={styles.logo} href={homeHref} aria-label={brand}>
          <Logo label={brand} />
        </a>

        <nav className={styles.nav} aria-label="Основное меню">
          {nav.map((item) => (
            <DesktopNavItem item={item} key={item.title} />
          ))}
        </nav>

        <div className={styles.actions}>
          <div className={styles.desktopActions}>
            {onSearch && (
              <IconButton icon="search" label="Поиск" variant="plain" onClick={onSearch} />
            )}
            <a className={styles.login} href={loginHref}>
              <Icon name="user" size={24} />
              {label}
            </a>
          </div>

          <div className={styles.mobileActions}>
            <Button variant="secondary" size="m" href={loginHref}>
              {label}
            </Button>
            {onSearch && <IconButton icon="search" label="Поиск" size="s" onClick={onSearch} />}
            <IconButton
              ref={burgerRef}
              icon={menuOpen ? 'close' : 'menu'}
              label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              size="s"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? menuId : undefined}
              onClick={() => setMenuOpen((open) => !open)}
            />
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className={styles.mobileMenu} id={menuId} ref={menuRef}>
          <div className="tb-container">
            <nav aria-label="Мобильное меню">
              {nav.map((item) => (
                <div key={item.title}>
                  <a
                    className={styles.mobileNavLink}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.title}
                  </a>
                  {item.children && (
                    <ul aria-label={`Подразделы: ${item.title}`}>
                      {item.children.map((child) => (
                        <li key={child.title}>
                          <a
                            className={styles.mobileNavLink}
                            href={child.href}
                            onClick={() => setMenuOpen(false)}
                          >
                            {child.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
            <div className={styles.mobileMenuFooter}>
              <Button variant="primary" size="m" href={loginHref} fullWidth>
                {label}
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
