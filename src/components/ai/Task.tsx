import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './Task.module.css';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from './Trace';
import { Icon, type IconName } from '../ui/Icon';
import { Spinner } from '../ui/Display';
import { Text } from '../ui/Typography';
import { cx } from '../../lib/cx';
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
    <div className={cx(styles.task, className)} {...rest}>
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
  const content = (
    <TraceLine className={cx(step.status === 'pending' && styles.pending, className)} {...rest}>
      <TraceIcon>
        {step.icon ? <Icon name={step.icon} size={16} /> : statusIcon(step.status ?? 'done')}
      </TraceIcon>
      <TraceTitle className={styles.title}>{step.title}</TraceTitle>
      {step.file && (
        <Text as="span" size="xs" tone="secondary" className={styles.file}>
          {step.file}
        </Text>
      )}
    </TraceLine>
  );

  const href = step.href ? safeHref(step.href) : undefined;
  if (href) {
    return (
      <a className={styles.stepLink} href={href}>
        {content}
      </a>
    );
  }

  return content;
}

export function TaskItemFile({ className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <Text as="span" size="xs" tone="secondary" className={cx(styles.file, className)} {...rest} />
  );
}
