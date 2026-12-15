import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from 'react';
import { IconButton } from '../ui/icon-button';
import type { IconName } from '../ui/icon';
import { cn } from '../../lib/cn';
import { useControllableState } from '../../lib/use-controllable-state';
import { useLabels } from '../../lib/labels';

export type ChatSidebarSide = 'left' | 'right';

interface ChatLayoutContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  side: ChatSidebarSide;
}

const ChatLayoutContext = createContext<ChatLayoutContextValue | null>(null);

export function useChatLayout() {
  const context = useContext(ChatLayoutContext);
  if (!context) throw new Error('useChatLayout must be used inside <ChatLayout>');
  return context;
}

export interface ChatLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebar: ReactNode;
  children: ReactNode;
  sidebarSide?: ChatSidebarSide;
  sidebarOpen?: boolean;
  defaultSidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  sidebarWidth?: number;
}

export function ChatLayout({
  sidebar,
  children,
  sidebarSide = 'right',
  sidebarOpen,
  defaultSidebarOpen = true,
  onSidebarOpenChange,
  sidebarWidth = 240,
  className,
  ...rest
}: ChatLayoutProps) {
  const [open, setOpen] = useControllableState({
    value: sidebarOpen,
    defaultValue: defaultSidebarOpen,
    onChange: onSidebarOpenChange,
  });
  const context = useMemo<ChatLayoutContextValue>(
    () => ({ open, setOpen, side: sidebarSide }),
    [open, setOpen, sidebarSide]
  );

  return (
    <ChatLayoutContext.Provider value={context}>
      <div
        data-slot="chat-layout"
        className={cn(
          'grid h-full min-h-0 overflow-hidden rounded-surface bg-surface inset-ring-1 inset-ring-border transition-[grid-template-columns] duration-slow ease-out',
          sidebarSide === 'left'
            ? 'grid-cols-[var(--tb-chat-sidebar-width,240px)_minmax(0,1fr)]'
            : 'grid-cols-[minmax(0,1fr)_var(--tb-chat-sidebar-width,240px)]',
          !open &&
            (sidebarSide === 'left'
              ? 'grid-cols-[0_minmax(0,1fr)]'
              : 'grid-cols-[minmax(0,1fr)_0]'),
          className
        )}
        data-open={open}
        data-side={sidebarSide}
        style={{ '--tb-chat-sidebar-width': `${sidebarWidth}px` } as CSSProperties}
        {...rest}
      >
        <div
          data-chat-sidebar
          className={cn(
            'row-start-1 min-w-0 overflow-clip border-border',
            sidebarSide === 'left' ? 'col-start-1 border-r' : 'col-start-2 border-l'
          )}
          inert={!open}
        >
          {sidebar}
        </div>
        <div
          className={cn(
            'row-start-1 flex min-h-0 min-w-0 flex-col',
            sidebarSide === 'left' ? 'col-start-2' : 'col-start-1'
          )}
        >
          {children}
        </div>
      </div>
    </ChatLayoutContext.Provider>
  );
}

export function ChatSidebarToggle({
  icon,
  label,
  className,
  ...rest
}: Omit<React.ComponentProps<typeof IconButton>, 'icon' | 'label'> & {
  icon?: IconName;
  label?: string;
}) {
  const labels = useLabels();
  const { open, setOpen, side } = useChatLayout();
  const collapse = side === 'left' ? 'chevronLeft' : 'chevronRight';
  const expand = side === 'left' ? 'chevronRight' : 'chevronLeft';

  return (
    <IconButton
      data-slot="chat-sidebar-toggle"
      {...rest}
      icon={icon ?? (open ? collapse : expand)}
      label={label ?? (open ? labels.hideChatList : labels.showChatList)}
      aria-expanded={open}
      variant="plain"
      size="xs"
      className={className}
      onClick={() => setOpen(!open)}
    />
  );
}
