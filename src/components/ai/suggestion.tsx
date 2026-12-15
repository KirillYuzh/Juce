import { Button } from '../ui/button';
import { cn } from '../../lib/cn';

export function Suggestions({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="suggestions"
      className={cn(
        'tb-scroll-fade-x flex gap-2 overflow-x-auto overscroll-x-contain py-0.5',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Suggestion({ children, className, ...rest }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="outline"
      size="s"
      data-slot="suggestion"
      className={cn('flex-none whitespace-nowrap', className)}
      {...rest}
    >
      {children}
    </Button>
  );
}
