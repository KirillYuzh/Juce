import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { Input } from './input';
import { Button } from './button';
import { Text } from './text';
import { useControllableState } from '../../lib/use-controllable-state';
import { useRovingFocus } from '../../lib/use-roving-focus';
import { useLabels } from '../../lib/labels';

export const COLOR_PRESETS = [
  '#ff6574',
  '#ff979c',
  '#c20e4d',
  '#2b6fc4',
  '#006fee',
  '#12b5c4',
  '#2f9e4f',
  '#6460e8',
  '#f2c230',
  '#1a1a1a',
] as const;

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function normalizeHex(input: string): string | null {
  const value = input.trim();
  if (!HEX_PATTERN.test(value)) return null;
  const digits = value.replace(/^#/, '').toLowerCase();
  const full =
    digits.length <= 4
      ? digits
          .split('')
          .map((digit) => digit + digit)
          .join('')
      : digits;
  return `#${full}`;
}

export interface ColorPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  colors?: readonly string[];
  label?: string;
  hint?: string;
  disabled?: boolean;
}

export function ColorPicker({
  value,
  defaultValue,
  onChange,
  colors = COLOR_PRESETS,
  label,
  hint,
  className,
  disabled,
  ...rest
}: ColorPickerProps) {
  const labels = useLabels();
  const resolvedLabel = label ?? labels.color;
  const palette = [
    ...new Set(
      colors.map((color) => normalizeHex(color)).filter((color): color is string => color !== null)
    ),
  ];
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue:
      defaultValue === undefined ? (palette[0] ?? '') : (normalizeHex(defaultValue) ?? ''),
    onChange,
  });
  const [draft, setDraft] = useState(selected);
  const swatchRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedHex = normalizeHex(selected);
  const invalidHex = draft.trim().length > 0 && normalizeHex(draft) === null;
  const swatches =
    selectedHex && !palette.includes(selectedHex) ? [selectedHex, ...palette] : palette;
  const currentIndex = selectedHex ? swatches.indexOf(selectedHex) : -1;

  useEffect(() => {
    if (document.activeElement !== inputRef.current) setDraft(selected);
  }, [selected]);

  const choose = (color: string) => {
    setSelected(color);
    setDraft(color);
  };

  const onSwatchKeyDown = useRovingFocus({
    count: swatches.length,
    index: currentIndex,
    orientation: 'both',
    onMove: (next) => {
      const swatch = swatches[next];
      if (!swatch) return;
      choose(swatch);
      swatchRefs.current[next]?.focus();
    },
  });

  const onHexChange = (raw: string) => {
    setDraft(raw);
    const hex = normalizeHex(raw);
    if (hex) setSelected(hex);
  };

  return (
    <div
      className={cn('flex min-w-0 flex-col gap-3', className)}
      data-slot="color-picker"
      {...rest}
    >
      {swatches.length > 0 ? (
        <div
          role="radiogroup"
          aria-label={resolvedLabel}
          aria-disabled={disabled || undefined}
          className="flex flex-wrap gap-2"
          data-slot="color-picker-swatches"
          onKeyDown={onSwatchKeyDown}
        >
          {swatches.map((color, index) => {
            const checked = color === selectedHex;

            return (
              <Button
                key={color}
                ref={(node) => {
                  swatchRefs.current[index] = node;
                }}
                variant="ghost"
                size="s"
                role="radio"
                aria-checked={checked}
                aria-label={color}
                title={color}
                disabled={disabled}
                tabIndex={checked || (currentIndex < 0 && index === 0) ? 0 : -1}
                data-slot="color-picker-swatch"
                className="size-8 flex-none rounded-circle p-0 inset-ring-1 inset-ring-border-control transition-[box-shadow,scale] duration-fast hover:scale-[1.08] focus-visible:focus-outline aria-checked:inset-ring-2 aria-checked:inset-ring-surface aria-checked:ring-2 aria-checked:ring-primary disabled:cursor-default disabled:opacity-40"
                style={{ backgroundColor: color }}
                onClick={() => choose(color)}
              />
            );
          })}
        </div>
      ) : null}
      <Input
        ref={inputRef}
        size="s"
        spellCheck={false}
        disabled={disabled}
        aria-label={resolvedLabel === labels.color ? labels.colorHex : `${resolvedLabel}: HEX`}
        value={draft}
        error={invalidHex ? labels.colorInvalid : undefined}
        onChange={(event) => onHexChange(event.target.value)}
        onBlur={() => {
          if (!invalidHex) setDraft(selected);
        }}
      />
      {hint ? (
        <Text as="span" size="s" tone="secondary">
          {hint}
        </Text>
      ) : null}
    </div>
  );
}
