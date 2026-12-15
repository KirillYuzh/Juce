import type { ComponentPropsWithRef } from 'react';
import { cn } from '../../lib/cn';
import { useNestedRadius } from '../../lib/radius';
import { useMergedRef } from '../../lib/use-merged-ref';
import { FieldShell, FloatingPlaceholder, useTextField } from './field';
import type { InputSize } from './field';

export type { InputSize } from './field';

interface TextareaSizeClasses {
  height: string;
  text: string;
  padY: string;
  floatPadY: string;
  overlayText: string;
  overlayStart: string;
  overlayEnd: string;
  overlayTop: string;
  floatTop: string;
}

const TEXTAREA_SIZE: Record<InputSize, TextareaSizeClasses> = {
  l: {
    height: 'min-h-30',
    text: 'text-l',
    padY: 'pt-4 pb-4',
    floatPadY: 'pt-6 pb-4',
    overlayText: 'text-l',
    overlayStart: 'start-4',
    overlayEnd: 'end-4',
    overlayTop: 'top-4',
    floatTop: 'peer-focus:top-1.5 peer-not-placeholder-shown:top-1.5',
  },
  m: {
    height: 'min-h-24',
    text: 'text-m',
    padY: 'pt-3 pb-3',
    floatPadY: 'pt-5 pb-3',
    overlayText: 'text-m',
    overlayStart: 'start-4',
    overlayEnd: 'end-4',
    overlayTop: 'top-3',
    floatTop: 'peer-focus:top-0.5 peer-not-placeholder-shown:top-0.5',
  },
  s: {
    height: 'min-h-20',
    text: 'text-s',
    padY: 'pt-2 pb-2',
    floatPadY: 'pt-4 pb-2',
    overlayText: 'text-s',
    overlayStart: 'start-3',
    overlayEnd: 'end-3',
    overlayTop: 'top-2.5',
    floatTop: 'peer-focus:top-0 peer-not-placeholder-shown:top-0',
  },
};

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  label?: string;
  hint?: string;
  error?: string;
  size?: InputSize;
  requiredMark?: boolean;
  fieldClassName?: string;
}

export function Textarea({
  label,
  hint,
  error,
  size = 'l',
  requiredMark = true,
  fieldClassName,
  id,
  className,
  required,
  placeholder,
  'aria-label': ariaLabel,
  ref,
  ...rest
}: TextareaProps) {
  const { controlId, floating, fieldProps } = useTextField({
    id,
    label,
    hint,
    error,
    placeholder,
    'aria-label': ariaLabel,
  });
  const [localRef, setRef] = useMergedRef(ref);
  useNestedRadius(localRef, true);
  const metrics = TEXTAREA_SIZE[size];

  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredMark={requiredMark}
      id={controlId}
      className={fieldClassName}
    >
      <textarea
        ref={setRef}
        id={controlId}
        data-slot="textarea"
        className={cn(
          'peer w-full min-w-0 resize-y border-0 rounded-tb-control bg-surface ps-4 pe-4 text-foreground font-text outline-none inset-ring-1 inset-ring-border-control transition-[background-color,box-shadow] duration-fast ease-standard placeholder:text-faint-foreground hover:bg-muted focus:bg-surface focus:inset-ring-2 focus:inset-ring-primary group-data-[invalid=true]:inset-ring-error',
          metrics.height,
          metrics.text,
          floating ? metrics.floatPadY : metrics.padY,
          className
        )}
        required={required}
        {...fieldProps}
        {...rest}
      />
      {floating && (
        <FloatingPlaceholder
          text={placeholder}
          required={required}
          requiredMark={requiredMark}
          className={cn(
            'peer-focus:text-xs peer-focus:leading-4 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:leading-4 peer-focus:text-muted-foreground peer-not-placeholder-shown:text-muted-foreground',
            metrics.overlayText,
            metrics.overlayTop,
            metrics.floatTop,
            metrics.overlayStart,
            metrics.overlayEnd
          )}
        />
      )}
    </FieldShell>
  );
}
