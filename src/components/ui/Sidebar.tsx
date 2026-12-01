import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import styles from './Sidebar.module.css';
import { IconButton } from './Button';
import { Skeleton } from './Display';
import { Text } from './Typography';
import { cx } from '../../lib/cx';
import { useDomId } from '../../lib/use-id';
import { safeHref } from '../../lib/url';
import { withoutAnchorProps } from '../../lib/link';
import { lockScroll } from '../../lib/scroll-lock';
import { useControllableState } from '../../lib/use-controllable-state';
import { useLabels } from '../../lib/labels';

export const SIDEBAR_WIDTH = '16rem';
export const SIDEBAR_WIDTH_MOBILE = '18rem';
export const SIDEBAR_WIDTH_ICON = '3.25rem';
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

interface SidebarContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  state: 'expanded' | 'collapsed';
  sidebarId: string;
  toggleSidebar: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) throw new Error('useSidebar must be used inside <SidebarProvider>');
  return context;
}

export interface SidebarProviderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SidebarProvider({
  children,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className,
  style,
  ...rest
}: SidebarProviderProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [openMobile, setOpenMobile] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasMobileOpen = useRef(false);
  const sidebarId = useDomId();

  const toggleSidebar = useCallback(() => {
    if (isMobile) setOpenMobile((current) => !current);
    else setOpen((current) => !current);
  }, [isMobile, setOpen]);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const apply = () => setIsMobile(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (openMobile) {
      wasMobileOpen.current = true;
      return;
    }
    if (wasMobileOpen.current) {
      wasMobileOpen.current = false;
      triggerRef.current?.focus();
    }
  }, [openMobile]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key.toLowerCase() !== SIDEBAR_KEYBOARD_SHORTCUT) return;
      if (!event.metaKey && !event.ctrlKey) return;
      if (event.altKey || event.shiftKey) return;
      const active = document.activeElement;
      const root = rootRef.current;
      const focusOutsideRoot =
        active instanceof Element &&
        active !== document.body &&
        active !== document.documentElement &&
        !root?.contains(active);
      if (focusOutsideRoot) return;
      if (
        active instanceof Element &&
        active.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }
      event.preventDefault();
      toggleSidebar();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleSidebar]);

  const value = useMemo<SidebarContextValue>(
    () => ({
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      state: open ? 'expanded' : 'collapsed',
      sidebarId,
      toggleSidebar,
      triggerRef,
    }),
    [open, setOpen, openMobile, isMobile, sidebarId, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={value}>
      <div
        ref={rootRef}
        className={cx(styles.provider, className)}
        style={
          {
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-mobile': SIDEBAR_WIDTH_MOBILE,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
            ...style,
          } as CSSProperties
        }
        {...rest}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  children: ReactNode;
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
}

export function Sidebar({
  children,
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  className,
  ...rest
}: SidebarProps) {
  const { state, openMobile, setOpenMobile, isMobile, sidebarId, triggerRef } = useSidebar();
  const labels = useLabels();
  const titleId = useDomId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const wasExpanded = useRef(false);

  useEffect(() => {
    if (isMobile) return;
    if (state === 'expanded') {
      wasExpanded.current = true;
      return;
    }
    if (!wasExpanded.current) return;
    wasExpanded.current = false;
    if (collapsible === 'offcanvas') triggerRef.current?.focus();
  }, [isMobile, state, collapsible, triggerRef]);

  useEffect(() => {
    if (!isMobile || !openMobile) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [isMobile, openMobile]);

  useEffect(() => {
    if (!isMobile || !openMobile) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const cancel = (event: Event) => {
      event.preventDefault();
      setOpenMobile(false);
    };
    dialog.addEventListener('cancel', cancel);
    return () => dialog.removeEventListener('cancel', cancel);
  }, [isMobile, openMobile, setOpenMobile]);

  useEffect(() => {
    if (!isMobile || !openMobile) return;
    return lockScroll();
  }, [isMobile, openMobile]);

  const content = (
    <>
      <span id={titleId} className={styles.srOnly}>
        {labels.sidebar}
      </span>
      {children}
    </>
  );

  if (isMobile) {
    if (!openMobile) return null;
    return (
      <dialog
        ref={dialogRef}
        id={sidebarId}
        className={cx(styles.sidebar, styles.drawer, className)}
        data-state="expanded"
        data-side={side}
        data-variant={variant}
        data-collapsible={collapsible}
        data-mobile
        aria-modal="true"
        aria-labelledby={titleId}
        {...rest}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;
          if (outside) setOpenMobile(false);
        }}
      >
        {content}
      </dialog>
    );
  }

  const closed = collapsible === 'offcanvas' && state === 'collapsed';

  return (
    <aside
      id={sidebarId}
      className={cx(styles.sidebar, className)}
      data-state={state}
      data-side={side}
      data-variant={variant}
      data-collapsible={collapsible}
      aria-labelledby={titleId}
      inert={closed || undefined}
      {...rest}
    >
      {content}
    </aside>
  );
}

export function SidebarTrigger({
  label,
  className,
  ...rest
}: Omit<React.ComponentProps<typeof IconButton>, 'icon' | 'label'> & { label?: string }) {
  const labels = useLabels();
  const { toggleSidebar, state, isMobile, openMobile, triggerRef } = useSidebar();
  const expanded = isMobile ? openMobile : state === 'expanded';
  return (
    <IconButton
      {...rest}
      ref={triggerRef}
      icon="menu"
      label={label ?? labels.toggleSidebar}
      variant="plain"
      className={cx(styles.trigger, className)}
      aria-expanded={expanded}
      onClick={toggleSidebar}
    />
  );
}

export function SidebarInset({ children, className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <main className={cx(styles.inset, className)} {...rest}>
      {children}
    </main>
  );
}

export function SidebarHeader({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.header, className)} {...rest}>
      {children}
    </div>
  );
}

export function SidebarFooter({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.footer, className)} {...rest}>
      {children}
    </div>
  );
}

export function SidebarContent({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.content, className)} {...rest}>
      {children}
    </div>
  );
}

export function SidebarSeparator({ className, ...rest }: React.HTMLAttributes<HTMLHRElement>) {
  return <hr className={cx(styles.separator, className)} {...rest} />;
}

export function SidebarGroup({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.group, className)} {...rest}>
      {children}
    </div>
  );
}

export function SidebarGroupLabel({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <Text
      as="div"
      size="xs"
      weight="medium"
      tone="muted"
      className={cx(styles.groupLabel, className)}
      {...rest}
    >
      {children}
    </Text>
  );
}

export function SidebarGroupAction({
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx(styles.groupAction, className)} {...rest}>
      {children}
    </button>
  );
}

export function SidebarGroupContent({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.groupContent, className)} {...rest}>
      {children}
    </div>
  );
}

export function SidebarMenu({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul className={cx(styles.menu, className)} {...rest}>
      {children}
    </ul>
  );
}

export function SidebarMenuItem({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLLIElement>) {
  return (
    <li className={cx(styles.menuItem, className)} {...rest}>
      {children}
    </li>
  );
}

export interface SidebarMenuButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    Pick<
      React.AnchorHTMLAttributes<HTMLAnchorElement>,
      'href' | 'target' | 'rel' | 'download' | 'referrerPolicy' | 'hrefLang'
    > {
  children: ReactNode;
  isActive?: boolean;
  icon?: ReactNode;
}

export function SidebarMenuButton({
  children,
  isActive,
  href,
  icon,
  className,
  ...rest
}: SidebarMenuButtonProps) {
  const active = Boolean(isActive);
  const classes = cx(styles.menuButton, className);
  const content = (
    <>
      {icon && (
        <span className={styles.menuIcon} aria-hidden="true">
          {icon}
        </span>
      )}
      <Text
        as="span"
        size="s"
        weight={active ? 'medium' : 'regular'}
        tone={active ? 'primary' : 'secondary'}
        className={styles.menuLabel}
      >
        {children}
      </Text>
    </>
  );

  if (href) {
    const destination = safeHref(href);
    if (destination === undefined) {
      return (
        <button
          type="button"
          className={classes}
          disabled
          {...(withoutAnchorProps(rest) as React.ComponentProps<'button'>)}
        >
          {content}
        </button>
      );
    }
    return (
      <a
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        className={classes}
        href={destination}
        data-active={isActive || undefined}
        aria-current={isActive || undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={classes} data-active={isActive || undefined} {...rest}>
      {content}
    </button>
  );
}

export function SidebarMenuAction({
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx(styles.menuAction, className)} {...rest}>
      {children}
    </button>
  );
}

export function SidebarMenuBadge({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <Text
      as="span"
      size="xs"
      weight="medium"
      tone="secondary"
      className={cx(styles.menuBadge, className)}
      {...rest}
    >
      {children}
    </Text>
  );
}

export function SidebarMenuSub({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul className={cx(styles.menuSub, className)} {...rest}>
      {children}
    </ul>
  );
}

export function SidebarMenuSubItem({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLLIElement>) {
  return (
    <li className={cx(styles.menuSubItem, className)} {...rest}>
      {children}
    </li>
  );
}

export function SidebarMenuSubButton({
  children,
  isActive,
  href,
  className,
  ...rest
}: SidebarMenuButtonProps) {
  const active = Boolean(isActive);
  const classes = cx(styles.menuSubButton, className);
  const label = (current: boolean) => (
    <Text
      as="span"
      size="s"
      weight={current ? 'medium' : 'regular'}
      tone={current ? 'primary' : 'secondary'}
      className={styles.menuLabel}
    >
      {children}
    </Text>
  );
  if (href) {
    const destination = safeHref(href);
    if (destination === undefined) {
      return (
        <button
          type="button"
          className={classes}
          disabled
          {...(withoutAnchorProps(rest) as React.ComponentProps<'button'>)}
        >
          {label(false)}
        </button>
      );
    }
    return (
      <a
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        className={classes}
        href={destination}
        data-active={isActive || undefined}
        aria-current={isActive || undefined}
      >
        {label(active)}
      </a>
    );
  }
  return (
    <button type="button" className={classes} data-active={isActive || undefined} {...rest}>
      {label(active)}
    </button>
  );
}

export function SidebarMenuSkeleton({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cx(styles.skeleton, className)} aria-hidden="true" {...rest}>
      <Skeleton className={styles.skeletonIcon} width={20} height={20} radius="xxs" />
      <Skeleton className={styles.skeletonText} width="60%" height={14} radius="xs" />
    </span>
  );
}

export function SidebarMenuSubSkeleton({
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cx(styles.subSkeleton, className)} aria-hidden="true" {...rest}>
      <Skeleton width="45%" height={12} radius="xxs" />
    </span>
  );
}

export function SidebarRail({ className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const labels = useLabels();
  const { toggleSidebar, state, sidebarId } = useSidebar();
  const expanded = state === 'expanded';
  return (
    <button
      type="button"
      className={cx(styles.rail, className)}
      aria-label={expanded ? labels.collapseSidebar : labels.expandSidebar}
      aria-expanded={expanded}
      aria-controls={sidebarId}
      onClick={toggleSidebar}
      {...rest}
    />
  );
}
