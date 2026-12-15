import {
  createContext,
  useContext,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type HTMLAttributes,
} from 'react';
import { cn } from '../../lib/cn';
import { useControllableState } from '../../lib/use-controllable-state';
import { useDomId } from '../../lib/use-id';
import { Button } from './button';

interface CollapsibleContextValue {
  open: boolean;
  contentId: string;
  keepMounted: boolean;
  setOpen: (open: boolean) => void;
}

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

export interface CollapsibleProps extends ComponentProps<'div'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  keepMounted?: boolean;
}

export function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  keepMounted = false,
  children,
  className,
  ...rest
}: CollapsibleProps) {
  const [current, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const reactId = useDomId();

  return (
    <CollapsibleContext.Provider
      value={{ open: current, contentId: `collapsible-${reactId}`, keepMounted, setOpen }}
    >
      <div
        data-slot="collapsible"
        {...rest}
        className={cn(className)}
        data-state={current ? 'open' : 'closed'}
      >
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

function useCollapsible(component: string) {
  const context = useContext(CollapsibleContext);
  if (!context) throw new Error(`${component} must be used inside <Collapsible>`);
  return context;
}

export function CollapsibleTrigger({
  children,
  onClick,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open, contentId, keepMounted, setOpen } = useCollapsible('CollapsibleTrigger');
  return (
    <Button
      variant="ghost"
      size="auto"
      data-slot="collapsible-trigger"
      {...rest}
      type="button"
      className={cn(
        'justify-start gap-0 rounded-none whitespace-normal font-normal leading-normal hover:bg-transparent',
        className
      )}
      aria-expanded={open}
      aria-controls={open || keepMounted ? contentId : undefined}
      data-state={open ? 'open' : 'closed'}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open);
      }}
    >
      {children}
    </Button>
  );
}

export function CollapsibleContent({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  const { open, contentId, keepMounted } = useCollapsible('CollapsibleContent');

  if (!open && !keepMounted) return null;

  return (
    <div
      data-slot="collapsible-content"
      {...rest}
      id={contentId}
      className={cn(className)}
      data-state={open ? 'open' : 'closed'}
      hidden={!open}
      inert={!open}
    >
      {children}
    </div>
  );
}
