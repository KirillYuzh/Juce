import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { radiusStyle, useNestedRadius, type RadiusValue } from '../../lib/radius';
import { useMergedRef } from '../../lib/use-merged-ref';
import { FieldShell, FloatingPlaceholder, useTextField } from './field';
import type { InputSize, InputVariant } from './field';

export type { InputSize, InputVariant } from './field';

interface InputSizeClasses {
  height: string;
  floatHeight: string;
  text: string;
  padY: string;
  floatPadY: string;
  overlayText: string;
  floatTop: string;
  suffixPos: string;
}

const INPUT_SIZE: Record<InputSize, InputSizeClasses> = {
  l: {
    height: 'min-h-14',
    floatHeight: 'min-h-14',
    text: 'text-l',
    padY: 'pt-4 pb-4',
    floatPadY: 'pt-6 pb-2',
    overlayText: 'text-l',
    floatTop: 'peer-focus:top-2 peer-not-placeholder-shown:top-2',
    suffixPos: 'end-3',
  },
  m: {
    height: 'min-h-11',
    floatHeight: 'min-h-13',
    text: 'text-m',
    padY: 'pt-2 pb-2',
    floatPadY: 'pt-5.5 pb-1.5',
    overlayText: 'text-m',
    floatTop: 'peer-focus:top-1.5 peer-not-placeholder-shown:top-1.5',
    suffixPos: 'end-3',
  },
  s: {
    height: 'min-h-9',
    floatHeight: 'min-h-11',
    text: 'text-s',
    padY: 'pt-2 pb-2',
    floatPadY: 'pt-5 pb-1',
    overlayText: 'text-s',
    floatTop: 'peer-focus:top-1 peer-not-placeholder-shown:top-1',
    suffixPos: 'end-3',
  },
};

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  size?: InputSize;
  variant?: InputVariant;
  radius?: Exclude<RadiusValue, 'pill'>;
  requiredMark?: boolean;
  suffixSlot?: ReactNode;
  className?: string;
  fieldClassName?: string;
}

export function Input({
  label,
  hint,
  error,
  size = 'l',
  variant,
  radius,
  requiredMark = true,
  suffixSlot,
  className,
  fieldClassName,
  id,
  style,
  required,
  placeholder,
  'aria-label': ariaLabel,
  ref,
  ...rest
}: InputProps) {
  const { controlId, floating, fieldProps } = useTextField({
    id,
    label,
    hint,
    error,
    placeholder,
    variant,
    'aria-label': ariaLabel,
  });
  const [localRef, setRef] = useMergedRef(ref);
  useNestedRadius(localRef, radius === undefined);
  const metrics = INPUT_SIZE[size];

  const padStart = 'var(--tb-radius, var(--tb-radius-control))';
  const padEnd = suffixSlot ? `calc(${padStart} + var(--tb-space-10))` : padStart;
  const paddingStyle: CSSProperties = {
    paddingInlineStart: padStart,
    paddingInlineEnd: padEnd,
  };
  const overlayStyle: CSSProperties = {
    insetInlineStart: padStart,
    insetInlineEnd: padEnd,
  };

  return (
    <FieldShell
      label={floating ? undefined : label}
      hint={hint}
      error={error}
      required={required}
      requiredMark={requiredMark}
      id={controlId}
      className={fieldClassName}
      controlStyle={radiusStyle(radius)}
    >
      <input
        ref={setRef}
        id={controlId}
        data-slot="input"
        className={cn(
          'peer w-full min-w-0 border-0 rounded-tb-control bg-surface text-foreground font-text outline-none inset-ring-1 inset-ring-border-control transition-[background-color,box-shadow] duration-fast ease-standard placeholder:text-faint-foreground hover:bg-muted focus:bg-surface focus:inset-ring-2 focus:inset-ring-primary group-data-[invalid=true]:inset-ring-error',
          metrics.height,
          floating && metrics.floatHeight,
          metrics.text,
          floating ? metrics.floatPadY : metrics.padY,
          className
        )}
        style={radiusStyle(radius, { ...paddingStyle, ...style })}
        required={required}
        {...fieldProps}
        {...rest}
      />
      {floating && (
        <FloatingPlaceholder
          text={label ?? placeholder}
          required={required}
          requiredMark={requiredMark}
          style={overlayStyle}
          className={cn(
            'top-1/2 -translate-y-1/2 peer-focus:translate-y-0 peer-not-placeholder-shown:translate-y-0 peer-focus:text-xs peer-focus:leading-4 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:leading-4 peer-focus:text-muted-foreground peer-not-placeholder-shown:text-muted-foreground',
            metrics.overlayText,
            metrics.floatTop
          )}
        />
      )}
      {suffixSlot && (
        <span
          className={cn(
            'absolute flex items-center gap-2 text-faint-foreground',
            metrics.suffixPos
          )}
        >
          {suffixSlot}
        </span>
      )}
    </FieldShell>
  );
}
