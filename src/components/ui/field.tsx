import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';

export type InputSize = 's' | 'm' | 'l';
export type InputVariant = 'default' | 'floating';

interface FieldShellProps {
  label?: string;
  hint?: string;
  error?: ReactNode;
  required?: boolean;
  requiredMark?: boolean;
  id: string;
  children: ReactNode;
  className?: string;
  controlClassName?: string;
  controlStyle?: CSSProperties;
  controlProps?: HTMLAttributes<HTMLDivElement> & { 'data-slot'?: string };
}

export function FieldShell({
  label,
  hint,
  error,
  required,
  requiredMark = true,
  id,
  children,
  className,
  controlClassName,
  controlStyle,
  controlProps,
}: FieldShellProps) {
  const style =
    controlStyle || controlProps?.style ? { ...controlStyle, ...controlProps?.style } : undefined;

  return (
    <div data-slot="field" className={cn('flex min-w-0 flex-col gap-2', className)}>
      {label && (
        <label
          id={`${id}-label`}
          className="inline-flex items-baseline gap-1 font-text text-s leading-5 font-medium text-muted-foreground"
          htmlFor={id}
        >
          {label}
          {required && requiredMark && (
            <span className="text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div
        {...controlProps}
        className={cn(
          'group relative flex min-w-0 items-center',
          controlClassName,
          controlProps?.className
        )}
        data-invalid={error ? true : undefined}
        style={style}
      >
        {children}
      </div>
      {error ? (
        <span id={`${id}-error`} role="alert" className="font-text text-s text-error-text">
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-hint`} className="font-text text-s text-muted-foreground">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

export function describedBy(id: string, hint?: string, error?: ReactNode) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface TextFieldOptions {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  variant?: InputVariant;
  'aria-label'?: string;
}

export function useTextField({
  id,
  label,
  hint,
  error,
  placeholder,
  variant,
  'aria-label': ariaLabel,
}: TextFieldOptions) {
  const generated = useDomId();
  const controlId = id ?? generated;
  const autoFloating = !label && Boolean(placeholder);
  const floating =
    variant === undefined
      ? autoFloating
      : variant === 'floating' && (Boolean(label) || Boolean(placeholder));
  const staticLabel = Boolean(label) && !floating;

  return {
    controlId,
    floating,
    fieldProps: {
      placeholder: floating ? ' ' : placeholder,
      'aria-label': staticLabel ? undefined : (label ?? ariaLabel ?? placeholder),
      'aria-describedby': describedBy(controlId, hint, error),
      'aria-invalid': error ? true : undefined,
    },
  };
}

export function FloatingPlaceholder({
  text,
  required,
  requiredMark,
  className,
  style,
}: {
  text?: string;
  required?: boolean;
  requiredMark: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      style={style}
      className={cn(
        'pointer-events-none absolute overflow-hidden text-ellipsis whitespace-nowrap font-text font-normal text-faint-foreground transition-[top,transform,font-size,color] duration-fast ease-standard',
        className
      )}
      aria-hidden="true"
    >
      {text}
      {required && requiredMark && <span className="ms-1 text-error">*</span>}
    </span>
  );
}
