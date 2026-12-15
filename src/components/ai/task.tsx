import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
} from './trace-collapsible';
import { Trace } from './trace';
import { TraceIcon, TraceLine, TraceTitle } from './trace-parts';
import { Icon, type IconName } from '../ui/icon';
import { Spinner } from '../ui/spinner';
import { Text } from '../ui/text';
import { cn } from '../../lib/cn';
import { safeHref } from '../../lib/url';

export type TaskStatus = 'running' | 'error' | 'done' | 'pending';

function statusIcon(status: TaskStatus = 'pending'): ReactNode {
  if (status === 'running') return <Spinner size={14} />;
  if (status === 'error') return <Icon name="alertCircle" size={16} />;
  if (status === 'done') return <Icon name="checkCircle" size={16} />;
  return <Icon name="plus" size={14} />;
}

export interface TaskStep {
  id: string;
  title: string;
  status?: TaskStatus;
  icon?: IconName;
  href?: string;
  file?: string;
}

export interface TaskProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title' | 'children'
> {
  title: string;
  status?: Exclude<TaskStatus, 'pending'>;
  steps?: TaskStep[];
  defaultOpen?: boolean;
  children?: ReactNode;
}

export function Task({
  title,
  status,
  steps = [],
  defaultOpen,
  children,
  className,
  ...rest
}: TaskProps) {
  const running = status === 'running';
  const [open, setOpen] = useState(() => defaultOpen ?? running);
  const touched = useRef(false);
  const wasRunning = useRef(running);

  useEffect(() => {
    if (running && !wasRunning.current && !touched.current && defaultOpen === undefined) {
      setOpen(true);
    }
    wasRunning.current = running;
  }, [defaultOpen, running]);

  const change = (next: boolean) => {
    touched.current = true;
    setOpen(next);
  };

  return (
    <div data-slot="task" className={cn('flex flex-col gap-1', className)} {...rest}>
      <Trace>
        <TraceCollapsible open={open} onOpenChange={change} keepMounted>
          <TraceCollapsibleTrigger>
            <TraceLine status={running ? 'running' : status === 'error' ? 'error' : undefined}>
              <TraceIcon>{statusIcon(status ?? 'done')}</TraceIcon>
              <TraceTitle>{title}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            {children ?? (
              <Trace>
                {steps.map((step) => (
                  <TaskItem key={step.id} step={step} />
                ))}
              </Trace>
            )}
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </div>
  );
}

export function TaskItem({
  step,
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement> & { step: TaskStep }) {
  const href = step.href ? safeHref(step.href) : undefined;
  const content = (
    <TraceLine data-slot="task-item" className={cn(className)} {...rest}>
      <TraceIcon>
        {step.icon ? <Icon name={step.icon} size={16} /> : statusIcon(step.status ?? 'done')}
      </TraceIcon>
      <TraceTitle
        className={cn('transition-colors duration-fast', href && 'group-hover:text-link')}
      >
        {step.title}
      </TraceTitle>
      {step.file && <TaskItemFile>{step.file}</TaskItemFile>}
    </TraceLine>
  );

  if (href) {
    return (
      <a className="group text-inherit" href={href}>
        {content}
      </a>
    );
  }

  return content;
}

export function TaskItemFile({ className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <Text
      as="span"
      size="xs"
      tone="secondary"
      data-slot="task-item-file"
      className={cn(
        'ml-1 inline-flex items-center gap-1 rounded-xxs bg-secondary-soft px-1.5 py-px',
        className
      )}
      {...rest}
    />
  );
}
