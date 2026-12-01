import type { ComponentProps } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/Collapsible';
import type { CollapsibleProps } from '../ui/Collapsible';
import styles from './Trace.module.css';
import { Text } from '../ui/Typography';
import { cx } from '../../lib/cx';

export type TraceStatus = 'running' | 'error';

export function Trace({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.trace, className)} {...rest}>
      {children}
    </div>
  );
}

export function TraceLine({
  children,
  status,
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement> & { status?: TraceStatus }) {
  return (
    <span className={cx(styles.line, className)} data-status={status} {...rest}>
      {children}
    </span>
  );
}

export function TraceIcon({ className, children, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cx(styles.icon, className)} {...rest}>
      {children}
    </span>
  );
}

export function TraceTitle({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cx(styles.title, className)} {...rest}>
      {children}
    </span>
  );
}

export function TraceDescription({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <Text as="span" size="xs" tone="muted" className={cx(styles.description, className)} {...rest}>
      {children}
    </Text>
  );
}

export function TraceCollapsible(props: CollapsibleProps) {
  return <Collapsible {...props} className={cx(styles.collapsible, props.className)} />;
}

export function TraceCollapsibleTrigger(props: ComponentProps<typeof CollapsibleTrigger>) {
  return <CollapsibleTrigger {...props} className={cx(styles.trigger, props.className)} />;
}

export function TraceCollapsibleContent(props: ComponentProps<typeof CollapsibleContent>) {
  return <CollapsibleContent {...props} className={cx(styles.content, props.className)} />;
}
