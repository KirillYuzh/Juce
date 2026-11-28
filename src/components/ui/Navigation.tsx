import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import styles from './Navigation.module.css';
import { Icon } from './Icon';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible';
import { cx } from '../../lib/cx';
import { useControllableState } from '../../lib/use-controllable-state';
import { useDomId } from '../../lib/use-id';
import { useRovingFocus } from '../../lib/use-roving-focus';

export interface TabItem {
  id: string;
  label: ReactNode;
  content?: ReactNode;
}

export type TabsVariant = 'segmented' | 'underline';

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: TabsVariant;
  className?: string;
  label?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'segmented',
  className,
  label = 'Разделы',
}: TabsProps) {
  const baseId = useDomId();
  const [active, setActive] = useControllableState({
    value,
    defaultValue: defaultValue ?? items[0]?.id ?? '',
    onChange,
  });
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (value !== undefined) return;
    if (!items.length) return;
    if (!items.some((item) => item.id === active)) {
      const first = items[0];
      if (first) setActive(first.id);
    }
  }, [items, value, active, setActive]);

  const activeIndex = items.findIndex((item) => item.id === active);
  const currentIndex = activeIndex >= 0 ? activeIndex : items.length ? 0 : -1;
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
        className={cx(styles.tabs, 'tb-scrollbar-hidden', className)}
        data-variant={variant}
        role="tablist"
        aria-label={label}
      >
        {items.map((item, index) => {
          const selected = index === currentIndex;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={tabId(index)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={hasPanels ? panelId(index) : undefined}
              tabIndex={selected ? 0 : -1}
              className={cx(styles.tab, selected && styles.tabActive)}
              onClick={() => setActive(item.id)}
              onKeyDown={onTabKeyDown}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {hasPanels &&
        items.map((item, index) => (
          <div
            key={item.id}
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

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  openId?: string | null;
  onOpenChange?: (id: string | null) => void;
  multiple?: boolean;
  defaultOpenIds?: string[];
  defaultOpenId?: string;
  className?: string;
}

export function Accordion({
  items,
  openId,
  onOpenChange,
  multiple = false,
  defaultOpenIds,
  defaultOpenId,
  className,
}: AccordionProps) {
  const controlledOpenIds = useMemo(
    () => (openId === undefined ? undefined : openId === null ? [] : [openId]),
    [openId]
  );

  const [openIds, setOpenIds] = useControllableState<string[]>({
    value: controlledOpenIds,
    defaultValue: defaultOpenIds ?? (defaultOpenId ? [defaultOpenId] : []),
    onChange: (next) => onOpenChange?.(next[0] ?? null),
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
    <div className={cx(styles.accordion, className)}>
      {items.map((item) => {
        const open = openIds.includes(item.id);
        return (
          <Collapsible
            key={item.id}
            open={open}
            onOpenChange={() => toggle(item.id)}
            keepMounted
            className={styles.accordionItem}
          >
            <CollapsibleTrigger className={styles.accordionButton}>
              {item.title}
              <span className={styles.accordionChevron}>
                <Icon name="chevronDown" size={20} />
              </span>
            </CollapsibleTrigger>
            <CollapsibleContent className={styles.accordionPanel}>
              <div className={styles.accordionPanelInner}>{item.content}</div>
            </CollapsibleContent>
          </Collapsible>
        );
      })}
    </div>
  );
}
