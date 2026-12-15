import type { ComponentProps } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  type CollapsibleProps,
} from '../ui/collapsible';
import { cn } from '../../lib/cn';

export function TraceCollapsible(props: CollapsibleProps) {
  return (
    <Collapsible
      data-slot="trace-collapsible"
      {...props}
      className={cn('flex flex-col gap-0.5', props.className)}
    />
  );
}

export function TraceCollapsibleTrigger(props: ComponentProps<typeof CollapsibleTrigger>) {
  return (
    <CollapsibleTrigger
      data-slot="trace-collapsible-trigger"
      {...props}
      className={cn(
        'block w-full -ml-1.5 rounded-xs bg-transparent px-1.5 py-0.5 text-left transition-colors duration-fast hover:bg-gray-100 focus-visible:focus-outline',
        props.className
      )}
    />
  );
}

export function TraceCollapsibleContent(props: ComponentProps<typeof CollapsibleContent>) {
  return (
    <CollapsibleContent
      data-slot="trace-collapsible-content"
      {...props}
      className={cn(
        "relative pt-1 pr-0 pb-2 pl-6.5 font-text text-s leading-5 text-muted-foreground before:absolute before:inset-y-0 before:left-2 before:w-px before:bg-border before:content-['']",
        props.className
      )}
    />
  );
}
