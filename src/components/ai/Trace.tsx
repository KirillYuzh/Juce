import type { ComponentProps, ReactNode } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/Collapsible';
import type { CollapsibleProps } from '../ui/Collapsible';
import styles from './Trace.module.css';
import { Text } from '../ui/Typography';
import { cx } from '../../lib/cx';

export type TraceStatus = 'running' | 'error';

export function Trace({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(styles.trace, className)}>{children}</div>;
}

export function TraceLine({
  children,
  status,
  className,
}: {
  children: ReactNode;
  status?: TraceStatus;
  className?: string;
}) {
  return (
    <span className={cx(styles.line, className)} data-status={status}>
      {children}
    </span>
  );
}

export function TraceIcon({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx(styles.icon, className)}>{children}</span>;
}

export function TraceTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx(styles.title, className)}>{children}</span>;
}

export function TraceDescription({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Text as="span" size="xs" tone="muted" className={cx(styles.description, className)}>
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
