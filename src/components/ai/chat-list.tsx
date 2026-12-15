import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../ui/button';
import { IconButton } from '../ui/icon-button';
import { Icon, type IconName } from '../ui/icon';
import { Skeleton } from '../ui/skeleton';
import { Input } from '../ui/input';
import { StateMessage } from '../ui/state-message';
import { AlertDialog } from '../ui/alert-dialog';
import { Text } from '../ui/text';
import { useCopy } from '../ui/clipboard';
import { cn } from '../../lib/cn';
import { getModalLayer } from '../../lib/modal-layer';
import { useDismiss } from '../../lib/use-dismiss';
import { useRovingFocus } from '../../lib/use-roving-focus';
import { useLabels } from '../../lib/labels';

export interface ChatListItem {
  id: string;
  title: string;
  preview?: string;
}

export interface ChatListProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  'onSelect' | 'onCopy'
> {
  chats: ChatListItem[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  onCreate?: () => void;
  onDelete?: (id: string) => void;
  onCopy?: (chat: ChatListItem) => void;
  onDownload?: (chat: ChatListItem) => void;
  loading?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  newChatLabel?: string;
  emptyText?: string;
  'aria-label'?: string;
}

const chatText = (chat: ChatListItem) => [chat.title, chat.preview].filter(Boolean).join('\n\n');

const chatFileName = (title: string) => {
  const cleaned = Array.from(title, (char) => {
    const code = char.codePointAt(0) ?? 0;
    return code < 0x20 || code === 0x7f || '<>:"/\\|?*'.includes(char) ? ' ' : char;
  })
    .join('')
    .replace(/\s+/g, ' ')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, 120)
    .trim();
  return `${cleaned || 'chat'}.txt`;
};

const downloadChat = (chat: ChatListItem) => {
  const url = URL.createObjectURL(new Blob([chatText(chat)], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = chatFileName(chat.title);
  link.rel = 'noopener';
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};

interface ChatActionsProps {
  chat: ChatListItem;
  onCopy: (chat: ChatListItem) => void;
  onDownload?: (chat: ChatListItem) => void;
  onDelete?: (chat: ChatListItem, trigger: HTMLButtonElement | null) => void;
}

function ChatActions({ chat, onCopy, onDownload, onDelete }: ChatActionsProps) {
  const labels = useLabels();
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null);

  const close = (restoreFocus = true) => {
    setOpen(false);
    setPosition(null);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useDismiss({
    open,
    onDismiss: () => {
      setOpen(false);
      setPosition(null);
    },
    ref: rootRef,
    escape: false,
  });

  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      if (
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth
      ) {
        setOpen(false);
        setPosition(null);
        return;
      }
      const gap = 4;
      const menuHeight = menuRef.current?.getBoundingClientRect().height ?? 0;
      const below = rect.bottom + gap;
      const above = rect.top - gap - menuHeight;
      const top = below + menuHeight <= window.innerHeight || above < 0 ? below : above;
      setPosition({ top, right: window.innerWidth - rect.right });
    };
    update();
    window.addEventListener('resize', update);
    document.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      document.removeEventListener('scroll', update, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    itemsRef.current[0]?.focus();
  }, [open]);

  const actions: Array<{
    id: string;
    label: string;
    icon: IconName;
    danger?: boolean;
    run: () => void;
  }> = [
    {
      id: 'copy',
      label: labels.copyChat,
      icon: 'copy',
      run: () => onCopy(chat),
    },
    {
      id: 'download',
      label: labels.downloadChat,
      icon: 'download',
      run: () => (onDownload ? onDownload(chat) : downloadChat(chat)),
    },
  ];

  if (onDelete) {
    actions.push({
      id: 'delete',
      label: labels.deleteChat,
      icon: 'trash',
      danger: true,
      run: () => onDelete(chat, triggerRef.current),
    });
  }

  const onMenuKeyDown = useRovingFocus({
    count: actions.length,
    index: focusedIndex,
    orientation: 'vertical',
    onMove: (next) => itemsRef.current[next]?.focus(),
  });

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'Tab') {
      close(false);
      return;
    }
    onMenuKeyDown(event);
  };

  const layer = typeof document === 'undefined' ? null : (getModalLayer() ?? document.body);

  return (
    <div
      className="absolute top-1/2 right-2 -translate-y-1/2 opacity-0 pointer-events-none transition-opacity duration-fast ease-out group-focus-within/row:pointer-events-auto group-focus-within/row:opacity-100 group-hover/row:pointer-events-auto group-hover/row:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
      ref={rootRef}
    >
      <IconButton
        ref={triggerRef}
        icon="more"
        size="xs"
        variant="ghost"
        label={labels.chatActions(chat.title)}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      />
      {open &&
        layer &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[700] flex min-w-[168px] flex-col gap-0.5 rounded-popover bg-surface p-1 shadow-popover"
            style={{
              position: 'fixed',
              top: position?.top ?? 0,
              right: position?.right ?? 0,
              visibility: position ? undefined : 'hidden',
            }}
            role="menu"
            aria-label={labels.chatActions(chat.title)}
            onKeyDown={onKeyDown}
            onPointerDown={(event) => event.stopPropagation()}
          >
            {actions.map((action, index) => (
              <Button
                key={action.id}
                ref={(element) => {
                  itemsRef.current[index] = element;
                }}
                variant="ghost"
                size="s"
                role="menuitem"
                className={cn(
                  'flex h-auto w-full cursor-pointer items-center justify-start gap-2 rounded-control border-0 bg-transparent px-3 py-2 text-left font-normal text-foreground transition-colors duration-fast ease-out hover:bg-hover focus-visible:focus-outline focus-visible:-outline-offset-2',
                  action.danger && 'text-error-text hover:bg-error-soft'
                )}
                onFocus={() => setFocusedIndex(index)}
                onClick={() => {
                  close(false);
                  action.run();
                }}
              >
                <Icon name={action.icon} size={16} />
                <Text as="span" size="s" tone={action.danger ? 'error' : undefined}>
                  {action.label}
                </Text>
              </Button>
            ))}
          </div>,
          layer
        )}
    </div>
  );
}

const ITEM_CLASS = cn(
  "flex h-auto w-full cursor-pointer flex-col items-stretch justify-start gap-0.5 rounded-tb-control border-0 bg-transparent py-3 pr-11 pl-4 text-left font-normal text-foreground transition-[background-color,color,box-shadow] duration-fast ease-out before:absolute before:top-1/2 before:left-1 before:h-5 before:w-[3px] before:-translate-y-1/2 before:origin-center before:scale-y-0 before:rounded-pill before:bg-primary before:opacity-0 before:transition-[transform,opacity] before:duration-base before:ease-out before:content-[''] hover:bg-hover hover:before:scale-y-100 hover:before:opacity-100 focus-visible:focus-outline focus-visible:before:scale-y-100 focus-visible:before:opacity-100 active:bg-field-hover"
);

export function ChatList({
  chats,
  activeId,
  onSelect,
  onCreate,
  onDelete,
  onCopy,
  onDownload,
  loading = false,
  searchable = true,
  searchPlaceholder,
  newChatLabel,
  emptyText,
  className,
  'aria-label': ariaLabel,
  ...rest
}: ChatListProps) {
  const labels = useLabels();
  const resolvedSearchPlaceholder = searchPlaceholder ?? labels.chatSearchPlaceholder;
  const resolvedNewChatLabel = newChatLabel ?? labels.newChat;
  const resolvedEmptyText = emptyText ?? labels.chatEmpty;
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<ChatListItem | null>(null);
  const pendingFocus = useRef<{ id: string | null } | null>(null);
  const deleteTrigger = useRef<HTMLButtonElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const { copy } = useCopy();

  const texts = useMemo(() => {
    const map = new Map<string, string>();
    for (const chat of chats) map.set(chat.id, chatText(chat));
    return map;
  }, [chats]);

  const copyChat = (chat: ChatListItem) => {
    if (onCopy) {
      onCopy(chat);
      return;
    }
    void copy(texts.get(chat.id) ?? chatText(chat));
  };

  const needle = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      needle
        ? chats.filter((chat) =>
            `${chat.title} ${chat.preview ?? ''}`.toLowerCase().includes(needle)
          )
        : chats,
    [chats, needle]
  );

  const liveText = loading
    ? ''
    : needle
      ? filtered.length > 0
        ? labels.searchResults(filtered.length)
        : labels.nothingFound
      : filtered.length === 0
        ? resolvedEmptyText
        : '';

  const focusSearch = useCallback(() => {
    searchRef.current?.querySelector('input')?.focus();
  }, []);

  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const index = pending.id === null ? -1 : filtered.findIndex((chat) => chat.id === pending.id);
    if (index === -1) {
      focusSearch();
      return;
    }
    setActiveIndex(index);
    itemsRef.current[index]?.focus();
  }, [filtered, focusSearch]);

  useEffect(() => {
    if (pendingDelete !== null) return;
    const trigger = deleteTrigger.current;
    deleteTrigger.current = null;
    if (trigger?.isConnected) trigger.focus();
  }, [pendingDelete]);

  const focusItem = (index: number) => {
    setActiveIndex(index);
    itemsRef.current[index]?.focus();
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      if (filtered.length === 0) return;
      event.preventDefault();
      if (event.key === 'Home') {
        focusItem(0);
        return;
      }
      if (event.key === 'End') {
        focusItem(filtered.length - 1);
        return;
      }
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next =
        activeIndex === null
          ? step > 0
            ? 0
            : filtered.length - 1
          : Math.min(Math.max(activeIndex + step, 0), filtered.length - 1);
      focusItem(next);
    }

    if (event.key === 'Escape') setActiveIndex(null);
  };

  const handleItemKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      focusItem(event.key === 'Home' ? 0 : filtered.length - 1);
      return;
    }

    if (event.key === 'ArrowDown' && index + 1 < filtered.length) {
      event.preventDefault();
      focusItem(index + 1);
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (index === 0) {
        setActiveIndex(null);
        focusSearch();
      } else {
        focusItem(index - 1);
      }
    }

    if (event.key === 'Escape') {
      setActiveIndex(null);
      focusSearch();
    }
  };

  return (
    <aside
      data-slot="chat-list"
      className={cn(
        'flex h-full min-h-0 w-full min-w-[var(--tb-chat-sidebar-width,240px)] flex-col gap-2 bg-transparent px-2 pb-2 [--tb-radius-parent:var(--tb-radius-surface)] [--tb-radius-parent-padding:var(--tb-space-2)] [--tb-radius:max(0px,calc(var(--tb-radius-parent,var(--tb-radius-control))-var(--tb-radius-parent-padding,0px)))]',
        className
      )}
      data-chat-list
      aria-label={ariaLabel ?? labels.chats}
      aria-busy={loading || undefined}
      {...rest}
    >
      <div role="status" aria-live="polite" className="tb-visually-hidden">
        {liveText}
      </div>

      {(searchable || onCreate) && (
        <div className="flex min-h-14 flex-none items-center gap-2">
          {searchable && (
            <div ref={searchRef} className="min-w-0 flex-1">
              <Input
                size="s"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={resolvedSearchPlaceholder}
                aria-label={labels.chatSearch}
              />
            </div>
          )}
          {onCreate && (
            <IconButton
              icon="plus"
              size="xs"
              variant="plain"
              label={resolvedNewChatLabel}
              onClick={onCreate}
            />
          )}
        </div>
      )}

      <div className="tb-scroll-fade-y min-h-0 flex-1 overflow-y-auto" data-chat-list-scroll>
        {loading ? (
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {Array.from({ length: 4 }, (_, index) => (
              <li key={index} className="relative min-w-0">
                <ChatListItemSkeleton />
              </li>
            ))}
          </ul>
        ) : filtered.length === 0 ? (
          <div aria-hidden="true">
            <StateMessage title={needle ? labels.nothingFound : resolvedEmptyText} />
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {filtered.map((chat, index) => {
              const active = chat.id === activeId;
              return (
                <li key={chat.id} className="group/row relative min-w-0">
                  <Button
                    variant="ghost"
                    size="l"
                    ref={(element) => {
                      itemsRef.current[index] = element;
                    }}
                    className={cn(
                      ITEM_CLASS,
                      active &&
                        'bg-secondary hover:bg-secondary active:bg-secondary before:scale-y-100 before:opacity-100'
                    )}
                    data-chat-item
                    aria-current={active ? 'true' : undefined}
                    onFocus={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleItemKeyDown(event, index)}
                    onClick={() => onSelect?.(chat.id)}
                  >
                    <Text
                      as="span"
                      size="s"
                      weight="medium"
                      className="truncate leading-5 transition-[filter] duration-fast ease-out"
                    >
                      {chat.title}
                    </Text>
                    {chat.preview && (
                      <Text
                        as="span"
                        size="s"
                        tone="secondary"
                        className={cn(
                          'wrap-anywhere line-clamp-2 leading-5 transition-[filter] duration-fast ease-out',
                          active && 'text-inherit opacity-80'
                        )}
                      >
                        {chat.preview}
                      </Text>
                    )}
                  </Button>

                  <ChatActions
                    chat={chat}
                    onCopy={copyChat}
                    onDownload={onDownload}
                    onDelete={
                      onDelete
                        ? (target, trigger) => {
                            deleteTrigger.current = trigger;
                            setPendingDelete(target);
                          }
                        : undefined
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (open) return;
          setPendingDelete(null);
        }}
        title={pendingDelete ? labels.deleteChatTitle(pendingDelete.title) : ''}
        description={labels.deleteChatDescription}
        cancelLabel={labels.keepChat}
        confirmLabel={labels.deleteChat}
        onConfirm={() => {
          if (!pendingDelete) return;
          const removed = filtered.findIndex((chat) => chat.id === pendingDelete.id);
          const neighbor =
            removed === -1
              ? null
              : (filtered[removed + 1]?.id ?? filtered[removed - 1]?.id ?? null);
          pendingFocus.current = { id: neighbor };
          deleteTrigger.current = null;
          onDelete?.(pendingDelete.id);
        }}
      />
    </aside>
  );
}

export function ChatListItemSkeleton({
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="chat-list-item-skeleton"
      className={cn('block h-[86px]', className)}
      data-chat-skeleton
      aria-hidden="true"
      {...rest}
    >
      <Skeleton className="h-full" height="100%" />
    </span>
  );
}
