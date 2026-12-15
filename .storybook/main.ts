import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';
import { buildStorySources } from './story-sources';

function storySourcesPlugin(): Plugin {
  const virtualId = 'virtual:story-sources';
  const resolvedId = `\0${virtualId}`;
  return {
    name: 'juce-story-sources',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    load(id) {
      if (id !== resolvedId) return;
      const sources = buildStorySources();
      return `export const storySources = ${JSON.stringify(sources)};`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.endsWith('.stories.tsx')) return;
      const module = server.moduleGraph.getModuleById(resolvedId);
      if (module) server.moduleGraph.invalidateModule(module);
    },
  };
}

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  staticDirs: ['../public'],
  viteFinal: (config) => {
    config.plugins = [...(config.plugins ?? []), tailwindcss(), storySourcesPlugin()];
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
