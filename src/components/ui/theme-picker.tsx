import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Text } from './text';
import { Button } from './button';
import { useTheme } from './theme-provider';
import { useLabels } from '../../lib/labels';

export interface ThemePickerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'named' | 'dots';
  label?: ReactNode;
}

export function ThemePicker({ variant = 'named', label, className, ...rest }: ThemePickerProps) {
  const labels = useLabels();
  const { theme, setTheme, themes } = useTheme();
  const named = variant === 'named';
  const resolvedLabel = label ?? labels.theme;
  const groupLabel = typeof resolvedLabel === 'string' ? resolvedLabel : labels.theme;

  return (
    <div
      className={cn('flex min-w-0 flex-col gap-2', className)}
      data-slot="theme-picker"
      {...rest}
    >
      {named ? (
        <Text as="span" size="s" weight="medium" tone="secondary">
          {resolvedLabel}
        </Text>
      ) : null}
      <div role="group" aria-label={groupLabel} className="flex flex-wrap items-center gap-1">
        {themes.map((item) => {
          const pressed = item.value === theme;
          return (
            <Button
              key={item.value}
              variant="ghost"
              size="s"
              aria-pressed={pressed}
              aria-label={item.title}
              title={item.title}
              data-slot="theme-picker-option"
              className={cn(
                'group inline-flex h-auto cursor-pointer items-center gap-3 rounded-control border-0 bg-transparent p-1 transition-colors duration-fast hover:bg-hover focus-visible:focus-outline focus-visible:[outline-offset:var(--tb-space-1)]',
                !named && 'rounded-circle'
              )}
              onClick={() => setTheme(item.value)}
            >
              <span
                className="size-8 flex-none rounded-circle inset-ring-1 inset-ring-border-control transition-[box-shadow,scale] duration-fast group-hover:scale-[1.08] group-aria-pressed:[outline:2px_solid_var(--tb-text-primary)] group-aria-pressed:[outline-offset:2px]"
                data-slot="theme-picker-dot"
              >
                <span
                  className="block size-full bg-primary [border-radius:inherit]"
                  data-slot="theme-picker-fill"
                  data-theme={item.value}
                />
              </span>
              {named ? (
                <Text
                  as="span"
                  size="s"
                  tone={pressed ? 'primary' : 'secondary'}
                  className="whitespace-nowrap"
                >
                  {item.title}
                </Text>
              ) : null}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
