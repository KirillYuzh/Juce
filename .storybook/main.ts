import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  staticDirs: ['../public'],
  viteFinal: (config) => {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    config.server ??= {};
    config.server.watch ??= {};
    const ignored = config.server.watch.ignored;
    config.server.watch.ignored = [
      ...(Array.isArray(ignored) ? ignored : ignored ? [ignored] : []),
      '**/docs-site/**',
      '**/dist/**',
      '**/artifacts/**',
    ];
    return config;
  },
};

export default config;
