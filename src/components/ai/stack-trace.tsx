import { useMemo } from 'react';
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
} from './trace-collapsible';
import { Trace } from './trace';
import { TraceIcon, TraceLine, TraceTitle } from './trace-parts';
import { Icon } from '../ui/icon';
import { IconButton } from '../ui/icon-button';
import { Button } from '../ui/button';
import { useCopy } from '../ui/clipboard';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';

export interface StackFrame {
  raw: string;
  path?: string;
  line?: number;
  column?: number;
  internal: boolean;
}

export function parseStackTrace(stack: string, unknownError = 'Неизвестная ошибка') {
  const lines = stack
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const error = lines[0] ?? unknownError;
  const frames: StackFrame[] = lines.slice(1).map((raw) => {
    const match = raw.match(/([^()\s]+):(\d+):(\d+)\)?\s*$/);
    return {
      raw,
      path: match?.[1],
      line: match ? Number(match[2]) : undefined,
      column: match ? Number(match[3]) : undefined,
      internal: raw.includes('node_modules'),
    };
  });
  return { error, frames };
}

export interface StackTraceProps extends React.HTMLAttributes<HTMLDivElement> {
  stack: string;
  defaultOpen?: boolean;
  onFilePathClick?: (path: string, line?: number, column?: number) => void;
  title?: string;
}

export function StackTrace({
  stack,
  defaultOpen = false,
  onFilePathClick,
  className,
  title,
  ...rest
}: StackTraceProps) {
  const labels = useLabels();
  const { error, frames } = useMemo(
    () => parseStackTrace(stack, labels.stackUnknownError),
    [stack, labels.stackUnknownError]
  );
  const { copied, copy } = useCopy(stack);

  return (
    <Trace data-slot="stack-trace" className={className} {...rest}>
      <TraceCollapsible defaultOpen={defaultOpen}>
        <div className="flex items-center gap-1">
          <TraceCollapsibleTrigger className="w-auto min-w-0 flex-1">
            <TraceLine status="error">
              <TraceIcon>
                <Icon name="alertCircle" size={16} />
              </TraceIcon>
              <TraceTitle>{title ?? labels.stackError(error)}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <IconButton
            icon={copied ? 'check' : 'copy'}
            label={copied ? labels.copied : labels.copyStack}
            size="xs"
            variant="ghost"
            className="size-7 text-muted-foreground hover:bg-gray-100 hover:text-foreground"
            onClick={copy}
          />
        </div>
        <TraceCollapsibleContent>
          <div className="flex max-h-[320px] flex-col gap-2 overflow-auto rounded-xs bg-muted p-3 font-mono text-xs leading-[18px] font-normal">
            <p className="m-0 wrap-anywhere text-error-text">{error}</p>
            <ol className="m-0 flex list-none flex-col gap-0.5 p-0">
              {frames.map((frame, index) => (
                <li
                  key={`${frame.raw}-${index}`}
                  className={cn(
                    'wrap-anywhere text-muted-foreground',
                    frame.internal && 'text-faint-foreground'
                  )}
                >
                  {frame.path && onFilePathClick ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="s"
                      className="inline h-auto justify-start whitespace-normal rounded-none bg-transparent px-0 py-0 font-normal text-xs leading-[18px] text-left text-inherit hover:bg-transparent hover:text-link hover:underline"
                      onClick={() => onFilePathClick(frame.path!, frame.line, frame.column)}
                    >
                      {frame.raw}
                    </Button>
                  ) : (
                    frame.raw
                  )}
                </li>
              ))}
            </ol>
          </div>
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <span aria-live="polite" className="tb-visually-hidden">
        {copied ? labels.copied : ''}
      </span>
    </Trace>
  );
}
