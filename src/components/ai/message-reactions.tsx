import { useState } from 'react';
import { IconButton } from '../ui/icon-button';
import { useCopy } from '../ui/clipboard';
import { useLabels } from '../../lib/labels';
import { MessageFooter } from './message';

export interface MessageReactionsProps extends React.HTMLAttributes<HTMLDivElement> {
  content: string;
  onRetry?: () => void;
  retryOnly?: boolean;
}

export function MessageReactions({
  content,
  onRetry,
  retryOnly = false,
  className,
  ...rest
}: MessageReactionsProps) {
  const labels = useLabels();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const { copied, copy } = useCopy(content);

  if (retryOnly) {
    if (!onRetry) return null;
    return (
      <MessageFooter data-slot="message-reactions" className={className} {...rest}>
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
    <MessageFooter data-slot="message-reactions" className={className} {...rest}>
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
