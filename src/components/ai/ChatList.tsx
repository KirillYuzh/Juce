import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import styles from './ChatList.module.css';
import { IconButton } from '../ui/Button';
import { Icon, type IconName } from '../ui/Icon';
import { Skeleton } from '../ui/Display';
import { Input } from '../ui/Fields';
import { StateMessage } from '../ui/StateMessage';
import { AlertDialog } from '../ui/AlertDialog';
import { Text } from '../ui/Typography';
import { useCopy } from '../ui/clipboard';
import { cx } from '../../lib/cx';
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
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useDismiss({ open, onDismiss: () => setOpen(false), ref: rootRef, escape: false });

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

  return (
    <div className={styles.actions} ref={rootRef} onKeyDown={onKeyDown}>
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
      {open && (
        <div className={styles.menu} role="menu" aria-label={labels.chatActions(chat.title)}>
          {actions.map((action, index) => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              ref={(element) => {
                itemsRef.current[index] = element;
              }}
              className={cx(styles.menuItem, action.danger && styles.menuItemDanger)}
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
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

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
      className={cx(styles.list, className)}
      data-chat-list
      aria-label={ariaLabel ?? labels.chats}
      aria-busy={loading || undefined}
      {...rest}
    >
      <div role="status" aria-live="polite" className="tb-visually-hidden">
        {liveText}
      </div>

      {(searchable || onCreate) && (
        <div className={styles.toolbar}>
          {searchable && (
            <div ref={searchRef} className={styles.search}>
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

      <div className={cx(styles.scroll, 'tb-scroll-fade-y')} data-chat-list-scroll>
        {loading ? (
          <ul className={styles.items}>
            {Array.from({ length: 4 }, (_, index) => (
              <li key={index} className={styles.row}>
                <ChatListItemSkeleton />
              </li>
            ))}
          </ul>
        ) : filtered.length === 0 ? (
          <div aria-hidden="true">
            <StateMessage title={needle ? labels.nothingFound : resolvedEmptyText} />
          </div>
        ) : (
          <ul className={styles.items}>
            {filtered.map((chat, index) => (
              <li key={chat.id} className={styles.row}>
                <button
                  type="button"
                  ref={(element) => {
                    itemsRef.current[index] = element;
                  }}
                  className={styles.item}
                  data-chat-item
                  aria-current={chat.id === activeId ? 'true' : undefined}
                  onFocus={() => setActiveIndex(index)}
                  onKeyDown={(event) => handleItemKeyDown(event, index)}
                  onClick={() => onSelect?.(chat.id)}
                >
                  <Text as="span" size="s" weight="medium" className={styles.title}>
                    {chat.title}
                  </Text>
                  {chat.preview && (
                    <Text as="span" size="s" tone="secondary" className={styles.preview}>
                      {chat.preview}
                    </Text>
                  )}
                </button>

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
            ))}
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
      className={cx(styles.skeleton, className)}
      data-chat-skeleton
      aria-hidden="true"
      {...rest}
    >
      <Skeleton className={styles.skeletonBlock} height="100%" />
    </span>
  );
}
