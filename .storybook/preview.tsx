import type { Decorator, Preview } from '@storybook/react-vite';
import { storySources } from 'virtual:story-sources';
import { storySource } from '../src/lib/story-source';
import { THEMES } from '../src/styles/themes';
import '../src/styles/index.css';
import '../src/styles/reset.css';
import '../src/patterns/styles/tokens.css';
import './preview.css';

type ThemeGlobals = { theme?: string };

interface SourceContext {
  title?: string;
  id?: string;
}

const themeItems: { value: string; title: string }[] = THEMES.map(({ value, title }) => ({
  value,
  title,
}));

const withTheme: Decorator = (Story, context) => {
  const globals = context.globals as ThemeGlobals;
  document.documentElement.dataset.theme = globals.theme ?? 'light';
  return <Story />;
};

function fullStorySource(source: string, context: SourceContext): string {
  const slug = context.id?.split('--').pop();
  const title = context.title;
  if (slug && title) {
    const code = storySources[title]?.[slug];
    if (code) return code;
  }
  return storySource(source);
}

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [withTheme],
  initialGlobals: { theme: 'light' },
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: themeItems,
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    layout: 'centered',
    a11y: {
      test: 'error',
    },
    docs: {
      source: {
        transform: fullStorySource,
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      storySort: {
        order: ['Foundations', 'Primitives', 'Blocks', 'Chat', 'Utilities'],
      },
    },
  },
};

export default preview;
