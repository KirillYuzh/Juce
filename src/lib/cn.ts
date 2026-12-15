import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Tailwind-merge не знает токены Juce: без этих групп `text-s` считается
// цветом текста и выпадает рядом с `text-foreground`.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['xs', 's', 'm', 'l', 'xl', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
      'font-family': [{ font: ['text', 'heading', 'quote', 'mono'] }],
      tracking: [{ tracking: ['tight', 'snug', 'normal', 'wide'] }],
      rounded: [
        {
          rounded: [
            'xxs',
            'xs',
            's',
            'm',
            'l',
            'pill',
            'circle',
            'control',
            'surface',
            'popover',
            'chip',
            'switch',
            'avatar',
            'tb-xxs',
            'tb-control',
            'tb-surface',
          ],
        },
      ],
      shadow: [{ shadow: ['popover', 'modal', 'control', 'card', 'float'] }],
      duration: [{ duration: ['fast', 'base', 'slow'] }],
      ease: [{ ease: ['standard', 'out'] }],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
