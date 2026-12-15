import { Fragment, memo, useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { MessageScroller } from './message-scroller';
import { Bubble, BubbleContent } from './bubble';
import { Message, MessageContent } from './message';
import { MessageReactions } from './message-reactions';
import { PromptInput, type PromptInputPayload, type PromptInputStatus } from './prompt-input';
import { Suggestions, Suggestion } from './suggestion';
import { Reasoning } from './reasoning';
import { Sources, type SourceItem } from './sources';
import { Markdown } from './markdown';
import { Avatar } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';
import { StateMessage } from '../ui/state-message';
import { Heading } from '../ui/heading';
import { Text } from '../ui/text';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content?: string;
  extra?: ReactNode;
  reasoning?: string;
  reasoningDuration?: number | null;
  reasoningStreaming?: boolean;
  sources?: SourceItem[];
  streaming?: boolean;
  error?: boolean;
  errorText?: string;
}

type MessageActions = (message: ChatMessage) => ReactNode;

export interface ChatProps extends React.HTMLAttributes<HTMLDivElement> {
  messages: ChatMessage[];
  onSend: (payload: PromptInputPayload) => void;
  onStop?: () => void;
  onRetry?: (id: string) => void;
  status?: PromptInputStatus;
  suggestions?: readonly (string | ReactNode)[];
  title?: string;
  titleLevel?: 2 | 3 | 4;
  subtitle?: string;
  placeholder?: string;
  /** Заголовок пустого состояния. Без него и без `emptyState` пустое поле не показывается. */
  emptyTitle?: string;
  emptyText?: string;
  /** Своё пустое состояние; перекрывает `emptyTitle`/`emptyText`. */
  emptyState?: ReactNode;
  messageActions?: MessageActions;
  className?: string;
  footnote?: string;
  /** Полностью заменяет стандартную шапку с заголовком и подзаголовком. */
  header?: ReactNode;
  headerLeading?: ReactNode;
  headerTrailing?: ReactNode;
  framed?: boolean;
  showAuthor?: boolean;
  showReasoning?: boolean;
  showSources?: boolean;
  authorName?: string;
  authorInitials?: string;
  conversationKey?: string | number;
}

export function Chat({
  messages,
  onSend,
  onStop,
  onRetry,
  status,
  suggestions = [],
  title,
  titleLevel = 2,
  subtitle,
  placeholder,
  emptyTitle,
  emptyText,
  emptyState,
  messageActions,
  className,
  footnote,
  header,
  headerLeading,
  headerTrailing,
  framed = true,
  showAuthor = false,
  showReasoning = false,
  showSources = false,
  authorName,
  authorInitials,
  conversationKey,
  ...rest
}: ChatProps) {
  const labels = useLabels();
  const emptyKey = useDomId();
  const scrollKey = conversationKey !== undefined ? String(conversationKey) : emptyKey;
  const anyStreaming = messages.some((message) => message.streaming);
  const composerStatus = status ?? (anyStreaming ? 'streaming' : 'ready');
  const busy = composerStatus === 'streaming' || composerStatus === 'submitted';
  const suggestionLock = useRef(false);
  const suggestionTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (suggestionTimer.current) window.clearTimeout(suggestionTimer.current);
    },
    []
  );
  const sendSuggestion = (text: string) => {
    if (busy || suggestionLock.current) return;
    suggestionLock.current = true;
    onSend({ text, files: [] });
    if (suggestionTimer.current) window.clearTimeout(suggestionTimer.current);
    suggestionTimer.current = window.setTimeout(() => {
      suggestionTimer.current = null;
      suggestionLock.current = false;
    }, 0);
  };
  const retry = useCallback((id: string) => onRetry?.(id), [onRetry]);
  const messageActionsRef = useRef(messageActions);
  messageActionsRef.current = messageActions;
  const hasMessageActions = messageActions !== undefined;
  const stableMessageActions = useMemo<MessageActions | undefined>(
    () => (hasMessageActions ? (message) => messageActionsRef.current?.(message) : undefined),
    [hasMessageActions]
  );
  const lastIndex = messages.length - 1;
  const assistantLabel = authorName ?? labels.assistantMessage;
  const hasHeader =
    title !== undefined ||
    subtitle !== undefined ||
    headerLeading !== undefined ||
    headerTrailing !== undefined;

  return (
    <div
      data-slot="chat"
      className={cn(
        'flex h-full min-h-0 flex-col overflow-hidden rounded-surface bg-surface inset-ring-1 inset-ring-border',
        !framed && 'rounded-none bg-transparent inset-ring-0',
        className
      )}
      {...rest}
    >
      {header !== undefined ? (
        header
      ) : hasHeader ? (
        <div className="flex min-h-14 items-center justify-between gap-4 border-b border-border px-5 max-[599px]:px-4 max-[599px]:py-3">
          <div className="flex min-w-0 items-center gap-3">
            {headerLeading}
            {(title !== undefined || subtitle !== undefined) && (
              <div className="flex min-w-0 flex-col gap-0.5">
                {title !== undefined && (
                  <Heading
                    level={titleLevel}
                    className="m-0 font-heading text-m leading-6 font-semibold tracking-normal"
                  >
                    {title}
                  </Heading>
                )}
                {subtitle !== undefined && (
                  <Text as="span" size="s" tone="secondary">
                    {subtitle}
                  </Text>
                )}
              </div>
            )}
          </div>
          {headerTrailing}
        </div>
      ) : null}

      <div className="relative flex min-h-0 flex-1 flex-col">
        <MessageScroller.Provider autoScroll defaultScrollPosition="end" resetKey={scrollKey}>
          <MessageScroller.Root className="min-h-0 flex-1">
            <MessageScroller.Viewport className="p-0">
              <MessageScroller.Content
                className="gap-6 px-5 py-6 max-[599px]:p-4"
                busy={anyStreaming}
              >
                {messages.length === 0 ? (
                  emptyState !== undefined ? (
                    emptyState
                  ) : emptyTitle !== undefined ? (
                    <StateMessage title={emptyTitle} text={emptyText} />
                  ) : null
                ) : (
                  messages.map((message, index) => (
                    <MessageScroller.Item
                      key={message.id}
                      messageId={message.id}
                      scrollAnchor={message.role === 'user'}
                      role="article"
                      aria-label={message.role === 'user' ? labels.userMessage : assistantLabel}
                    >
                      {message.role === 'user' ? (
                        <UserMessage message={message} />
                      ) : (
                        <AssistantMessage
                          message={message}
                          showAuthor={showAuthor}
                          showReasoning={showReasoning}
                          showSources={showSources}
                          onRetry={
                            onRetry && (message.error || index === lastIndex) ? retry : undefined
                          }
                          messageActions={stableMessageActions}
                          authorName={authorName}
                          authorInitials={authorInitials}
                        />
                      )}
                    </MessageScroller.Item>
                  ))
                )}
              </MessageScroller.Content>
            </MessageScroller.Viewport>
            <MessageScroller.Button />
          </MessageScroller.Root>
        </MessageScroller.Provider>
      </div>

      <div className="flex flex-col gap-2 px-5 pt-3 pb-4 max-[599px]:px-4 max-[599px]:pt-3 max-[599px]:pb-4">
        {suggestions.length > 0 && (
          <Suggestions>
            {suggestions.map((suggestion, index) =>
              typeof suggestion === 'string' ? (
                <Suggestion
                  key={`${index}-${suggestion}`}
                  onClick={() => sendSuggestion(suggestion)}
                  disabled={busy}
                >
                  {suggestion}
                </Suggestion>
              ) : (
                <Fragment key={index}>{suggestion}</Fragment>
              )
            )}
          </Suggestions>
        )}
        <PromptInput
          onSubmit={onSend}
          onStop={onStop}
          status={composerStatus}
          placeholder={placeholder}
        />
        {footnote && (
          <Text size="s" tone="muted" className="text-center">
            {footnote}
          </Text>
        )}
      </div>
    </div>
  );
}

const UserMessage = memo(function UserMessage({ message }: { message: ChatMessage }) {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble align="end" variant="muted">
          <BubbleContent>
            {message.extra !== undefined ? message.extra : message.content}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
});

const AssistantMessage = memo(function AssistantMessage({
  message,
  showAuthor,
  showReasoning,
  showSources,
  onRetry,
  messageActions,
  authorName,
  authorInitials,
}: {
  message: ChatMessage;
  showAuthor: boolean;
  showReasoning: boolean;
  showSources: boolean;
  onRetry?: (id: string) => void;
  messageActions?: MessageActions;
  authorName?: string;
  authorInitials?: string;
}) {
  const labels = useLabels();
  const pending = message.streaming && message.extra === undefined && !message.content?.trim();

  return (
    <Message>
      {showAuthor && authorName !== undefined && (
        <Text
          as="span"
          size="s"
          weight="medium"
          tone="secondary"
          className="flex items-center gap-2"
        >
          <Avatar initials={authorInitials} size="s" />
          {authorName}
        </Text>
      )}
      <MessageContent>
        {showReasoning && message.reasoning !== undefined && (
          <Reasoning
            text={message.reasoning}
            isStreaming={message.reasoningStreaming}
            duration={message.reasoningDuration}
          />
        )}
        {message.extra !== undefined ? (
          message.extra
        ) : pending ? (
          <div className="flex flex-col gap-2 py-1" role="status" aria-label={labels.pendingAnswer}>
            <Skeleton height={14} width="72%" radius="xxs" />
            <Skeleton height={14} width="100%" radius="xxs" />
            <Skeleton height={14} width="48%" radius="xxs" />
          </div>
        ) : message.content?.trim() ? (
          <Markdown streaming={message.streaming}>{message.content}</Markdown>
        ) : null}
        {message.error && (
          <Text as="span" role="alert" size="xs" tone="error">
            {message.errorText ?? labels.chatError}
          </Text>
        )}
        {showSources && message.sources && message.sources.length > 0 && (
          <Sources sources={message.sources} />
        )}
        {!message.streaming &&
          (messageActions ? (
            messageActions(message)
          ) : (
            <MessageReactions
              content={message.content ?? ''}
              onRetry={onRetry ? () => onRetry(message.id) : undefined}
              retryOnly={message.error}
            />
          ))}
      </MessageContent>
    </Message>
  );
});
