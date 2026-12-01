import { Fragment, memo, useCallback, useEffect, useRef, type ReactNode } from 'react';
import styles from './Chat.module.css';
import { MessageScroller } from './MessageScroller';
import { Bubble, BubbleContent, Message, MessageContent, MessageReactions } from './Message';
import { PromptInput, type PromptInputPayload, type PromptInputStatus } from './PromptInput';
import { Suggestions, Suggestion } from './Suggestion';
import { Reasoning } from './Reasoning';
import { Sources, type SourceItem } from './Sources';
import { Markdown } from './Markdown';
import { Avatar, Skeleton } from '../ui/Display';
import { StateMessage } from '../ui/StateMessage';
import { Heading, Text } from '../ui/Typography';
import { cx } from '../../lib/cx';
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
  const scrollKey =
    conversationKey !== undefined ? String(conversationKey) : (messages[0]?.id ?? emptyKey);
  const anyStreaming = messages.some((message) => message.streaming);
  const composerStatus = status ?? (anyStreaming ? 'streaming' : 'ready');
  const suggestionLock = useRef(false);
  useEffect(() => {
    suggestionLock.current = false;
  }, [composerStatus]);
  const sendSuggestion = (text: string) => {
    if (composerStatus !== 'ready' || suggestionLock.current) return;
    suggestionLock.current = true;
    onSend({ text, files: [] });
  };
  const retry = useCallback((id: string) => onRetry?.(id), [onRetry]);
  const lastIndex = messages.length - 1;
  const assistantLabel = authorName ?? labels.assistantMessage;
  const hasHeader =
    title !== undefined ||
    subtitle !== undefined ||
    headerLeading !== undefined ||
    headerTrailing !== undefined;

  return (
    <div className={cx(styles.chat, !framed && styles.plain, className)} {...rest}>
      {header !== undefined ? (
        header
      ) : hasHeader ? (
        <div className={styles.header}>
          <div className={styles.headerMain}>
            {headerLeading}
            {(title !== undefined || subtitle !== undefined) && (
              <div className={styles.headerText}>
                {title !== undefined && (
                  <Heading level={titleLevel} className={styles.title}>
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

      <div className={styles.body}>
        <MessageScroller.Provider autoScroll defaultScrollPosition="end" resetKey={scrollKey}>
          <MessageScroller.Root className={styles.scroller}>
            <MessageScroller.Viewport className={styles.viewport}>
              <MessageScroller.Content className={styles.content} busy={anyStreaming}>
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
                          messageActions={messageActions}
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

      <div className={styles.composer}>
        {suggestions.length > 0 && (
          <Suggestions>
            {suggestions.map((suggestion, index) =>
              typeof suggestion === 'string' ? (
                <Suggestion
                  key={`${index}-${suggestion}`}
                  onClick={() => sendSuggestion(suggestion)}
                  disabled={composerStatus !== 'ready'}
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
          <Text size="s" tone="muted" className={styles.footnote}>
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
        <Text as="span" size="s" weight="medium" tone="secondary" className={styles.author}>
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
          <div className={styles.pending} role="status" aria-label={labels.pendingAnswer}>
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
