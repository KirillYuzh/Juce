import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { useControllableState } from '../../lib/use-controllable-state';
import { useDomId } from '../../lib/use-id';
import { useRovingFocus } from '../../lib/use-roving-focus';
import { useLabels } from '../../lib/labels';
import { Button } from './button';

export interface TabItem {
  id: string;
  label: ReactNode;
  content?: ReactNode;
}

export type TabsVariant = 'segmented' | 'underline';

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: TabsVariant;
  label?: string;
}

export const tabsListVariants = cva('max-w-full overflow-x-auto tb-scrollbar-hidden', {
  variants: {
    variant: {
      segmented: 'inline-flex gap-1 rounded-popover bg-gray-100 p-1',
      underline: 'flex w-full gap-5 border-b border-border bg-transparent p-0',
    },
  },
  defaultVariants: {
    variant: 'segmented',
  },
});

export const tabVariants = cva(
  'inline-flex items-center transition-[background-color,box-shadow] duration-fast focus-visible:focus-outline',
  {
    variants: {
      variant: {
        segmented: 'flex-none rounded-control px-4 py-2.5',
        underline:
          'gap-2 -mb-px border-b-2 border-transparent px-0 py-3 focus-visible:-outline-offset-2',
      },
      selected: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'segmented',
        selected: false,
        class: 'hover:bg-option-hover',
      },
      {
        variant: 'segmented',
        selected: true,
        class: 'bg-option-selected shadow-control',
      },
      {
        variant: 'underline',
        selected: false,
        class: 'hover:border-border-strong',
      },
      {
        variant: 'underline',
        selected: true,
        class: 'border-primary',
      },
    ],
    defaultVariants: {
      variant: 'segmented',
      selected: false,
    },
  }
);

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'segmented',
  className,
  label,
  ...rest
}: TabsProps) {
  const labels = useLabels();
  const baseId = useDomId();
  const [active, setActive] = useControllableState<string | undefined>({
    value,
    defaultValue: defaultValue ?? items[0]?.id,
    onChange: (next) => {
      if (next !== undefined) onChange?.(next);
    },
  });
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (active !== undefined) return;
    const first = items[0];
    if (first) setActive(first.id);
  }, [active, items, setActive]);

  const currentIndex = items.findIndex((item) => item.id === active);
  const focusIndex = currentIndex >= 0 ? currentIndex : items.length ? 0 : -1;
  const hasPanels = items.some((item) => item.content !== undefined);
  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = (index: number) => `${baseId}-panel-${index}`;

  const selectTab = (index: number) => {
    const item = items[index];
    if (!item) return;
    setActive(item.id);
    tabRefs.current[index]?.focus();
  };

  const onTabKeyDown = useRovingFocus({
    count: items.length,
    index: currentIndex,
    onMove: selectTab,
  });

  return (
    <>
      <div
        data-slot="tabs-list"
        className={cn(tabsListVariants({ variant }), className)}
        data-variant={variant}
        role="tablist"
        aria-label={label ?? labels.sections}
        {...rest}
      >
        {items.map((item, index) => {
          const selected = index === currentIndex;
          return (
            <Button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={tabId(index)}
              data-slot="tabs-trigger"
              type="button"
              variant="ghost"
              size="auto"
              role="tab"
              aria-selected={selected}
              aria-controls={hasPanels ? panelId(index) : undefined}
              tabIndex={index === focusIndex ? 0 : -1}
              className={cn(
                'justify-start gap-0 whitespace-normal font-normal leading-normal',
                variant === 'underline' ? 'rounded-none hover:bg-transparent' : '',
                variant === 'segmented' && selected ? 'hover:bg-option-selected' : '',
                tabVariants({ variant, selected }),
                'group'
              )}
              onClick={() => setActive(item.id)}
              onKeyDown={onTabKeyDown}
            >
              <span
                className={cn(
                  'font-text text-m',
                  variant === 'underline'
                    ? selected
                      ? 'font-medium text-foreground'
                      : 'font-normal text-muted-foreground group-hover:text-foreground'
                    : 'font-normal text-foreground'
                )}
              >
                {item.label}
              </span>
            </Button>
          );
        })}
      </div>
      {hasPanels &&
        items.map((item, index) => (
          <div
            key={item.id}
            data-slot="tabs-content"
            role="tabpanel"
            id={panelId(index)}
            aria-labelledby={tabId(index)}
            tabIndex={0}
            hidden={index !== currentIndex}
          >
            {item.content}
          </div>
        ))}
    </>
  );
}
