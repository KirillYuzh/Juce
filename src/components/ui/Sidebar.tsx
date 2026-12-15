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
import { cn } from '../../lib/cn';
import { Button } from './button';
import { IconButton } from './icon-button';
import { Skeleton } from './skeleton';
import { Text } from './text';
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
const MOBILE_QUERY = '(max-width: 767px)';
const rawButtonReset =
  'justify-start gap-0 rounded-none whitespace-normal font-normal leading-normal hover:bg-transparent disabled:cursor-pointer disabled:opacity-100';

function matchesMobileViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(MOBILE_QUERY).matches;
}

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
  const [isMobile, setIsMobile] = useState(matchesMobileViewport);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasMobileOpen = useRef(false);
  const sidebarId = useDomId();

  const toggleSidebar = useCallback(() => {
    if (isMobile) setOpenMobile((current) => !current);
    else setOpen((current) => !current);
  }, [isMobile, setOpen]);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(MOBILE_QUERY);
    const apply = () => {
      const next = query.matches;
      setIsMobile(next);
      if (!next) setOpenMobile(false);
    };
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
        data-slot="sidebar-provider"
        className={cn('flex min-h-full w-full bg-background', className)}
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
  onClick,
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
      <span id={titleId} className="tb-visually-hidden">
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
        data-slot="sidebar"
        data-state="expanded"
        data-side={side}
        data-variant={variant}
        data-collapsible={collapsible}
        data-mobile
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'group/sidebar fixed top-0 bottom-0 z-60 m-0 flex h-full max-h-none max-w-none w-(--sidebar-width-mobile) flex-none flex-col border-0 bg-muted p-0 text-foreground shadow-modal transition-[width,margin,transform] duration-base ease-standard backdrop:bg-overlay',
          side === 'right' ? 'right-0 left-auto' : 'left-0 right-auto',
          variant === 'inset' && 'bg-background',
          className
        )}
        {...rest}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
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
  const iconCollapsed = state === 'collapsed' && collapsible === 'icon';
  const offcanvasCollapsed = state === 'collapsed' && collapsible === 'offcanvas';
  const bordered = variant === 'sidebar';

  return (
    <aside
      id={sidebarId}
      data-slot="sidebar"
      data-state={state}
      data-side={side}
      data-variant={variant}
      data-collapsible={collapsible}
      data-collapsed={iconCollapsed ? 'icon' : undefined}
      aria-labelledby={titleId}
      inert={closed || undefined}
      className={cn(
        'group/sidebar relative flex w-(--sidebar-width) flex-none flex-col bg-muted transition-[width,margin,transform] duration-base ease-standard',
        bordered
          ? side === 'right'
            ? 'order-2 border-l border-border'
            : 'border-r border-border'
          : side === 'right' && 'order-2',
        variant === 'floating' && 'm-2 rounded-popover shadow-card',
        variant === 'inset' && 'bg-background',
        offcanvasCollapsed &&
          (side === 'right' ? '-mr-(--sidebar-width)' : '-ml-(--sidebar-width)'),
        iconCollapsed && 'w-(--sidebar-width-icon)',
        className
      )}
      {...rest}
    >
      {content}
    </aside>
  );
}

export function SidebarTrigger({
  label,
  className,
  onClick,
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
      className={cn('flex-none', className)}
      aria-expanded={expanded}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        toggleSidebar();
      }}
    />
  );
}

export function SidebarInset({ children, className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn('flex min-h-0 min-w-0 flex-1 flex-col bg-background', className)}
      {...rest}
    >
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
    <div
      data-slot="sidebar-header"
      className={cn(
        'flex flex-none flex-col gap-2 px-3 py-4 group-data-[collapsed=icon]/sidebar:px-2',
        className
      )}
      {...rest}
    >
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
    <div
      data-slot="sidebar-footer"
      className={cn(
        'mt-auto flex flex-none flex-col gap-2 px-3 py-4 group-data-[collapsed=icon]/sidebar:px-2',
        className
      )}
      {...rest}
    >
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
    <div
      data-slot="sidebar-content"
      className={cn('flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function SidebarSeparator({ className, ...rest }: React.HTMLAttributes<HTMLHRElement>) {
  return (
    <hr
      data-slot="sidebar-separator"
      className={cn('mx-3 my-2 border-0 border-t border-border', className)}
      {...rest}
    />
  );
}

export function SidebarGroup({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="sidebar-group"
      className={cn('relative flex flex-col gap-1 py-1', className)}
      {...rest}
    >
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
      data-slot="sidebar-group-label"
      className={cn(
        'px-2.5 py-1 tracking-wide uppercase whitespace-nowrap group-data-[collapsed=icon]/sidebar:hidden',
        className
      )}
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
    <Button
      type="button"
      variant="ghost"
      size="auto"
      data-slot="sidebar-group-action"
      className={cn(
        rawButtonReset,
        'absolute right-3 inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border-0 bg-transparent text-muted-foreground transition-colors duration-fast hover:bg-gray-100 hover:text-foreground focus-visible:focus-outline',
        className
      )}
      {...rest}
    >
      {children}
    </Button>
  );
}

export function SidebarGroupContent({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-slot="sidebar-group-content" className={cn('flex flex-col', className)} {...rest}>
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
    <ul
      data-slot="sidebar-menu"
      className={cn('m-0 flex list-none flex-col gap-0.5 p-0', className)}
      {...rest}
    >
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
    <li data-slot="sidebar-menu-item" className={cn('relative', className)} {...rest}>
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

const menuButtonClass =
  'group flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-control border-0 bg-transparent px-2.5 py-1.5 text-left no-underline transition-colors duration-fast text-muted-foreground hover:bg-gray-100 hover:text-foreground data-[active]:bg-secondary data-[active]:text-link data-[active]:hover:bg-secondary focus-visible:focus-outline group-data-[collapsed=icon]/sidebar:justify-center group-data-[collapsed=icon]/sidebar:p-1.5';

const menuLabelBase =
  'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap transition-colors duration-fast group-data-[collapsed=icon]/sidebar:sr-only';

export function SidebarMenuButton({
  children,
  isActive,
  href,
  icon,
  className,
  ...rest
}: SidebarMenuButtonProps) {
  const active = Boolean(isActive);
  const classes = cn(menuButtonClass, className);
  const buttonClasses = cn(rawButtonReset, classes);
  const content = (
    <>
      {icon && (
        <span
          className="inline-flex size-5 flex-none items-center justify-center text-current"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <Text
        as="span"
        size="s"
        weight={active ? 'medium' : 'regular'}
        tone={active ? 'link' : 'secondary'}
        data-slot="sidebar-menu-label"
        className={cn(menuLabelBase, active ? 'text-link' : 'group-hover:text-foreground')}
      >
        {children}
      </Text>
    </>
  );

  if (href) {
    const destination = safeHref(href);
    if (destination === undefined) {
      return (
        <Button
          type="button"
          variant="ghost"
          size="auto"
          data-slot="sidebar-menu-button"
          className={buttonClasses}
          disabled
          {...(withoutAnchorProps(rest) as React.ComponentProps<'button'>)}
        >
          {content}
        </Button>
      );
    }
    return (
      <a
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        data-slot="sidebar-menu-button"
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
    <Button
      type="button"
      variant="ghost"
      size="auto"
      data-slot="sidebar-menu-button"
      className={buttonClasses}
      data-active={isActive || undefined}
      {...rest}
    >
      {content}
    </Button>
  );
}

export function SidebarMenuAction({
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="auto"
      data-slot="sidebar-menu-action"
      className={cn(
        rawButtonReset,
        'absolute top-1/2 right-1.5 inline-flex size-[26px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs border-0 bg-transparent text-muted-foreground transition-colors duration-fast hover:bg-gray-200 hover:text-foreground focus-visible:focus-outline group-data-[collapsed=icon]/sidebar:hidden',
        className
      )}
      {...rest}
    >
      {children}
    </Button>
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
      data-slot="sidebar-menu-badge"
      className={cn(
        'absolute top-1/2 right-2.5 min-w-5 -translate-y-1/2 rounded-pill bg-surface px-1.5 text-center inset-ring-1 inset-ring-border group-data-[collapsed=icon]/sidebar:hidden',
        className
      )}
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
    <ul
      data-slot="sidebar-menu-sub"
      className={cn(
        'm-0 mt-0.5 mb-0.5 ml-5 flex list-none flex-col gap-0.5 border-l border-border py-0 pr-0 pl-2.5',
        className
      )}
      {...rest}
    >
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
    <li data-slot="sidebar-menu-sub-item" className={cn('relative', className)} {...rest}>
      {children}
    </li>
  );
}

const menuSubButtonClass =
  'group flex min-h-7.5 w-full cursor-pointer items-center rounded-xs border-0 bg-transparent px-2.5 py-1 text-left no-underline transition-colors duration-fast text-muted-foreground hover:bg-gray-100 hover:text-foreground data-[active]:text-link data-[active]:hover:bg-gray-100 focus-visible:focus-outline';

export function SidebarMenuSubButton({
  children,
  isActive,
  href,
  className,
  ...rest
}: SidebarMenuButtonProps) {
  const active = Boolean(isActive);
  const classes = cn(menuSubButtonClass, className);
  const buttonClasses = cn(rawButtonReset, classes);
  const label = (current: boolean) => (
    <Text
      as="span"
      size="s"
      weight={current ? 'medium' : 'regular'}
      tone={current ? 'link' : 'secondary'}
      data-slot="sidebar-menu-label"
      className={cn(menuLabelBase, current ? 'text-link' : 'group-hover:text-foreground')}
    >
      {children}
    </Text>
  );
  if (href) {
    const destination = safeHref(href);
    if (destination === undefined) {
      return (
        <Button
          type="button"
          variant="ghost"
          size="auto"
          data-slot="sidebar-menu-sub-button"
          className={buttonClasses}
          disabled
          {...(withoutAnchorProps(rest) as React.ComponentProps<'button'>)}
        >
          {label(false)}
        </Button>
      );
    }
    return (
      <a
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        data-slot="sidebar-menu-sub-button"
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
    <Button
      type="button"
      variant="ghost"
      size="auto"
      data-slot="sidebar-menu-sub-button"
      className={buttonClasses}
      data-active={isActive || undefined}
      {...rest}
    >
      {label(active)}
    </Button>
  );
}

export function SidebarMenuSkeleton({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="sidebar-menu-skeleton"
      className={cn('flex min-h-9 w-full items-center gap-2.5 px-2.5 py-1.5', className)}
      aria-hidden="true"
      {...rest}
    >
      <Skeleton className="flex-none" width={20} height={20} radius="xxs" />
      <Skeleton className="flex-none" width="60%" height={14} radius="xs" />
    </span>
  );
}

export function SidebarMenuSubSkeleton({
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="sidebar-menu-sub-skeleton"
      className={cn('flex min-h-7.5 w-full items-center px-2.5 py-1', className)}
      aria-hidden="true"
      {...rest}
    >
      <Skeleton width="45%" height={12} radius="xxs" />
    </span>
  );
}

export function SidebarRail({
  className,
  onClick,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const labels = useLabels();
  const { toggleSidebar, state, sidebarId } = useSidebar();
  const expanded = state === 'expanded';
  return (
    <Button
      type="button"
      variant="ghost"
      size="auto"
      data-slot="sidebar-rail"
      className={cn(
        rawButtonReset,
        'absolute top-0 bottom-0 z-2 w-6 cursor-col-resize border-0 bg-transparent before:absolute before:inset-y-0 before:-inset-x-2 after:absolute after:top-0 after:bottom-0 after:left-1/2 after:w-px hover:after:bg-border-strong focus-visible:focus-outline group-data-[side=left]/sidebar:-right-3 group-data-[side=right]/sidebar:-left-3',
        className
      )}
      aria-label={expanded ? labels.collapseSidebar : labels.expandSidebar}
      aria-expanded={expanded}
      aria-controls={sidebarId}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        toggleSidebar();
      }}
    />
  );
}
