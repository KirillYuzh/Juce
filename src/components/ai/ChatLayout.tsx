import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from 'react';
import styles from './ChatLayout.module.css';
import { IconButton } from '../ui/Button';
import type { IconName } from '../ui/Icon';
import { cx } from '../../lib/cx';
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
        className={cx(styles.layout, className)}
        data-open={open}
        data-side={sidebarSide}
        style={{ '--tb-chat-sidebar-width': `${sidebarWidth}px` } as CSSProperties}
        {...rest}
      >
        <div className={styles.sidebar} data-chat-sidebar inert={!open}>
          {sidebar}
        </div>
        <div className={styles.main}>{children}</div>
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
