import { useState, type ReactNode } from 'react';
import styles from './Message.module.css';
import { IconButton } from '../ui/Button';
import { useCopy } from '../ui/clipboard';
import { cx } from '../../lib/cx';
import { useLabels } from '../../lib/labels';

export type MessageAlign = 'start' | 'end';
export type BubbleVariant = 'muted' | 'accent' | 'outline';

export function Message({
  align = 'start',
  children,
  className,
}: {
  align?: MessageAlign;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(styles.message, className)} data-align={align}>
      {children}
    </div>
  );
}

export function MessageContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cx(styles.content, className)}>{children}</div>;
}

export function MessageFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cx(styles.footer, className)}>{children}</div>;
}

export interface MessageReactionsProps {
  content: string;
  onRetry?: () => void;
  retryOnly?: boolean;
  className?: string;
}

export function MessageReactions({
  content,
  onRetry,
  retryOnly = false,
  className,
}: MessageReactionsProps) {
  const labels = useLabels();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const { copied, copy } = useCopy(content);

  if (retryOnly) {
    if (!onRetry) return null;
    return (
      <MessageFooter className={className}>
        <IconButton
          icon="refresh"
          label={labels.retryResponse}
          size="xs"
          variant="ghost"
          onClick={onRetry}
        />
      </MessageFooter>
    );
  }

  return (
    <MessageFooter className={className}>
      <IconButton
        icon={copied ? 'check' : 'copy'}
        label={copied ? labels.copied : labels.copyResponse}
        size="xs"
        variant="ghost"
        onClick={copy}
      />
      <IconButton
        icon={vote === 'up' ? 'thumbsUpFilled' : 'thumbsUp'}
        label={labels.helpfulResponse}
        size="xs"
        variant="ghost"
        aria-pressed={vote === 'up'}
        onClick={() => setVote(vote === 'up' ? null : 'up')}
      />
      <IconButton
        icon={vote === 'down' ? 'thumbsDownFilled' : 'thumbsDown'}
        label={labels.unhelpfulResponse}
        size="xs"
        variant="ghost"
        aria-pressed={vote === 'down'}
        onClick={() => setVote(vote === 'down' ? null : 'down')}
      />
      {onRetry && (
        <IconButton
          icon="refresh"
          label={labels.retryResponse}
          size="xs"
          variant="ghost"
          onClick={onRetry}
        />
      )}
    </MessageFooter>
  );
}

export function Bubble({
  align = 'start',
  variant = 'muted',
  children,
  className,
}: {
  align?: MessageAlign;
  variant?: BubbleVariant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(styles.bubble, className)} data-align={align} data-variant={variant}>
      {children}
    </div>
  );
}

export function BubbleContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cx(styles.bubbleContent, className)}>{children}</div>;
}
