import { useEffect, useRef, useState } from 'react';
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
} from './trace-collapsible';
import { Trace } from './trace';
import { TraceDescription, TraceIcon, TraceLine, TraceTitle } from './trace-parts';
import { Icon } from '../ui/icon';
import { Spinner } from '../ui/spinner';
import { Text } from '../ui/text';
import { useLabels } from '../../lib/labels';

export interface ReasoningProps extends React.HTMLAttributes<HTMLDivElement> {
  text: string;
  isStreaming?: boolean;
  duration?: number | null;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Reasoning({
  text,
  isStreaming = false,
  duration = null,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...rest
}: ReasoningProps) {
  const labels = useLabels();
  const [innerOpen, setInnerOpen] = useState(() => defaultOpen ?? isStreaming);
  const touched = useRef(false);
  const wasStreaming = useRef(isStreaming);
  const current = open ?? innerOpen;

  useEffect(() => {
    touched.current = false;
  }, [text]);

  useEffect(() => {
    const started = isStreaming && !wasStreaming.current;
    wasStreaming.current = isStreaming;
    if (!started || touched.current || current) return;
    if (open === undefined) setInnerOpen(true);
    else onOpenChange?.(true);
  }, [current, isStreaming, onOpenChange, open]);

  const change = (next: boolean) => {
    touched.current = true;
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const line = (
    <TraceLine status={isStreaming ? 'running' : undefined}>
      <TraceIcon>
        {isStreaming ? <Spinner size={14} /> : <Icon name="checkCircle" size={16} />}
      </TraceIcon>
      <TraceTitle>
        <span className={isStreaming ? 'tb-shimmer' : undefined}>
          {isStreaming ? labels.reasoningStreaming : labels.reasoning}
        </span>
      </TraceTitle>
      {!isStreaming && duration !== null && <TraceDescription>{labels.reasoningDuration(duration)}</TraceDescription>}
    </TraceLine>
  );

  if (!text.trim()) {
    return (
      <Trace data-slot="reasoning" className={className} {...rest}>
        {line}
      </Trace>
    );
  }

  return (
    <Trace data-slot="reasoning" className={className} {...rest}>
      <TraceCollapsible open={current} onOpenChange={change}>
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Text size="s" tone="secondary" className="wrap-anywhere whitespace-pre-wrap">
            {text}
          </Text>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
