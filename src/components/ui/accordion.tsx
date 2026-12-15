import { useMemo, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useControllableState } from '../../lib/use-controllable-state';
import { Icon } from './icon';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

interface AccordionBaseProps extends HTMLAttributes<HTMLDivElement> {
  items: AccordionItem[];
  openId?: string | null;
  openIds?: string[] | null;
  multiple?: boolean;
  defaultOpenIds?: string[];
  defaultOpenId?: string;
}

export interface AccordionSingleProps extends AccordionBaseProps {
  multiple?: false;
  onOpenChange?: (id: string | null) => void;
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  multiple: true;
  onOpenChange?: (ids: string[]) => void;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

export function Accordion({
  items,
  openId,
  openIds: openIdsProp,
  onOpenChange,
  multiple = false,
  defaultOpenIds,
  defaultOpenId,
  className,
  ...rest
}: AccordionProps) {
  const controlledOpenIds = useMemo(() => {
    if (openIdsProp !== undefined) return openIdsProp === null ? [] : openIdsProp;
    if (openId === undefined) return undefined;
    return openId === null ? [] : [openId];
  }, [openId, openIdsProp]);

  const [openIds, setOpenIds] = useControllableState<string[]>({
    value: controlledOpenIds,
    defaultValue: defaultOpenIds ?? (defaultOpenId ? [defaultOpenId] : []),
    onChange: (next) => {
      if (multiple) {
        (onOpenChange as AccordionMultipleProps['onOpenChange'])?.(next);
      } else {
        (onOpenChange as AccordionSingleProps['onOpenChange'])?.(next[0] ?? null);
      }
    },
  });

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      if (multiple) {
        return prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id];
      }
      return prev.includes(id) ? [] : [id];
    });
  };

  return (
    <div data-slot="accordion" className={cn('flex flex-col', className)} {...rest}>
      {items.map((item) => {
        const open = openIds.includes(item.id);
        return (
          <Collapsible
            key={item.id}
            open={open}
            onOpenChange={() => toggle(item.id)}
            keepMounted
            data-slot="accordion-item"
            className="group border-b border-border last:border-b-0"
          >
            <CollapsibleTrigger
              data-slot="accordion-trigger"
              className="flex w-full items-center justify-between gap-4 rounded-xs py-5 text-left focus-visible:focus-outline"
            >
              <span className="font-text text-l font-medium text-foreground">{item.title}</span>
              <span className="flex-none transition-transform duration-fast ease-standard group-data-[state=open]:rotate-180">
                <Icon name="chevronDown" size={20} />
              </span>
            </CollapsibleTrigger>
            <CollapsibleContent
              data-slot="accordion-content"
              className="grid-rows-[0fr] pb-0 transition-[grid-template-rows,padding-bottom] duration-base ease-standard data-[state=open]:grid data-[state=open]:grid-rows-[1fr] data-[state=open]:pb-5"
            >
              <div className="overflow-hidden font-text text-m text-muted-foreground">
                {item.content}
              </div>
            </CollapsibleContent>
          </Collapsible>
        );
      })}
    </div>
  );
}
