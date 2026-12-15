import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';
import { useNestedRadius } from '../../lib/radius';
import { useControllableState } from '../../lib/use-controllable-state';
import { useDismiss, type DismissReason } from '../../lib/use-dismiss';
import { useRovingFocus } from '../../lib/use-roving-focus';
import { useLabels } from '../../lib/labels';
import { Icon } from './icon';
import { Button } from './button';
import { FieldShell, describedBy } from './field';
import type { InputSize } from './field';

export type { InputSize } from './field';

interface SelectSizeClasses {
  trigger: string;
  value: string;
  option: string;
}

const SELECT_SIZE: Record<InputSize, SelectSizeClasses> = {
  l: {
    trigger: 'min-h-14 py-1 ps-1 pe-3',
    value: 'ps-4 pe-4 text-l',
    option: 'text-l',
  },
  m: {
    trigger: 'min-h-11 py-1 ps-1 pe-3',
    value: 'ps-4 pe-4 text-m',
    option: 'text-m',
  },
  s: {
    trigger: 'min-h-9 py-1 ps-1 pe-2',
    value: 'ps-3 pe-3 text-s',
    option: 'text-s',
  },
};

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'defaultValue' | 'onChange' | 'type'
> {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  requiredMark?: boolean;
  options: SelectOption[];
  size?: InputSize;
  fieldClassName?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export function Select({
  label,
  hint,
  error,
  requiredMark = true,
  options,
  size = 'l',
  fieldClassName,
  id,
  name,
  className,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  ...rest
}: SelectProps) {
  const labels = useLabels();
  const generated = useDomId();
  const triggerId = id ?? generated;
  const listId = `${triggerId}-listbox`;
  const metrics = SELECT_SIZE[size];

  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue,
  });
  const selectedIndex = options.findIndex((option) => option.value === current);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreFocus = useRef(false);
  useNestedRadius(triggerRef, true);

  const openSelect = () => {
    if (disabled || !options.length) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    setCurrent(option.value);
    onChange?.(option.value);
    restoreFocus.current = true;
    setOpen(false);
  };

  const dismiss = useCallback((reason: DismissReason) => {
    restoreFocus.current = reason === 'escape';
    setOpen(false);
  }, []);

  useDismiss({ open, onDismiss: dismiss, ref: wrapperRef });

  useEffect(() => {
    if (!options.length) setOpen(false);
  }, [options.length]);

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open || !restoreFocus.current) return;
    restoreFocus.current = false;
    triggerRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${triggerId}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex, triggerId]);

  const moveActive = useRovingFocus({
    count: options.length,
    index: activeIndex,
    orientation: 'vertical',
    onMove: setActiveIndex,
  });

  const onListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(activeIndex);
      return;
    }
    if (event.key === 'Tab') {
      triggerRef.current?.focus();
      setOpen(false);
      return;
    }
    moveActive(event);
  };

  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredMark={requiredMark}
      id={triggerId}
      className={fieldClassName}
    >
      <div ref={wrapperRef} className="relative w-full">
        {name && <input type="hidden" name={name} value={current ?? ''} />}
        <Button
          {...rest}
          ref={triggerRef}
          id={triggerId}
          type="button"
          variant="ghost"
          size="auto"
          disabled={disabled}
          data-slot="select-trigger"
          className={cn(
            'justify-start gap-0 rounded-tb-control whitespace-normal font-normal leading-normal hover:bg-surface',
            'flex w-full cursor-pointer items-center gap-2 rounded-tb-control bg-surface text-left inset-ring-1 inset-ring-border-control transition-colors duration-fast focus-visible:focus-outline disabled:cursor-default disabled:opacity-50 group-data-[invalid=true]:inset-ring-error',
            metrics.trigger,
            className
          )}
          aria-label={label ? undefined : rest['aria-label']}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(triggerId, hint, error)}
          aria-controls={open && options.length ? listId : undefined}
          onClick={(event) => {
            rest.onClick?.(event);
            if (event.defaultPrevented) return;
            if (open) setOpen(false);
            else openSelect();
          }}
          onKeyDown={(event) => {
            rest.onKeyDown?.(event);
            if (event.defaultPrevented) return;
            if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              openSelect();
            }
          }}
        >
          <span
            className={cn(
              'min-w-0 flex-1 overflow-hidden rounded-tb-control bg-transparent text-ellipsis whitespace-nowrap font-text font-normal',
              metrics.value,
              selected ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            {selected?.label ?? labels.selectPlaceholder}
          </span>
          {!label && required && requiredMark && (
            <span className="text-error" aria-hidden="true">
              *
            </span>
          )}
          <span
            className={cn(
              'inline-flex flex-none pe-1 text-foreground transition-transform duration-fast ease-standard',
              open && 'rotate-180'
            )}
            aria-hidden="true"
          >
            <Icon name="chevronDown" size={20} />
          </span>
        </Button>

        {open && options.length > 0 && (
          <div
            data-slot="select-content"
            className="absolute inset-x-0 top-full z-[600] mt-2 max-h-72 overflow-hidden rounded-popover bg-gray-100 shadow-popover"
          >
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              aria-labelledby={triggerId}
              aria-activedescendant={
                options[activeIndex] ? `${triggerId}-${activeIndex}` : undefined
              }
              className="tb-scroll-fade-y flex max-h-72 flex-col gap-1 overflow-y-auto p-1 outline-none"
              onKeyDown={onListKeyDown}
            >
              {options.map((option, index) => (
                <li
                  key={option.value}
                  id={`${triggerId}-${index}`}
                  role="option"
                  aria-selected={index === selectedIndex}
                  data-slot="select-item"
                  className={cn(
                    'flex flex-none cursor-pointer items-center justify-between gap-2 rounded-tb-control px-4 py-2 text-left font-text text-foreground transition-colors duration-fast',
                    metrics.option,
                    index === selectedIndex
                      ? 'bg-option-selected shadow-control'
                      : index === activeIndex && 'bg-option-hover'
                  )}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(index)}
                >
                  {option.label}
                  {index === selectedIndex && <Icon name="check" size={20} />}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </FieldShell>
  );
}
