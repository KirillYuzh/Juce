import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import { fileURLToPath } from 'node:url';
import remarkBaseLinks from './remark-base-links.mjs';
import { componentDocs } from './src/data/components.ts';

const kit = fileURLToPath(new URL('../src', import.meta.url));
const docs = fileURLToPath(new URL('./src', import.meta.url));

// GitHub Pages отдаёт project site из подпапки, поэтому base приходит из
// окружения: локально `/`, в CI — `/Juce`.
const base = process.env.DOCS_BASE ?? '/';

export default defineConfig({
  site: 'https://kirillyuzh.github.io',
  base,
  redirects: {
    '/': `${base === '/' ? '' : base}/ru/`,
  },
  markdown: {
    remarkPlugins: [[remarkBaseLinks, { base }]],
  },
  integrations: [
    react(),
    starlight({
      title: 'Juce',
      description: 'React UI-кит Juce: примитивы, AI-паттерны, блоки и страницы.',
      defaultLocale: 'ru',
      locales: {
        ru: { label: 'Русский', lang: 'ru' },
        en: { label: 'English', lang: 'en' },
      },
      customCss: ['./src/styles/docs.css'],
      components: {
        Hero: './src/components/Hero.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/KirillYuzh/Juce' }],
      sidebar: [
        {
          label: 'Начало работы',
          translations: { en: 'Getting started' },
          items: ['getting-started/install', 'getting-started/quickstart'],
        },
        {
          label: 'Основы',
          translations: { en: 'Foundations' },
          items: ['foundations/layers', 'foundations/tokens', 'foundations/theming'],
        },
        {
          label: 'Компоненты',
          translations: { en: 'Components' },
          items: [
            'components',
            ...componentDocs.map((doc) => ({
              label: doc.title.ru,
              link: `components/${doc.slug}`,
              translations: { en: doc.title.en },
            })),
          ],
        },
        {
          label: 'Практика',
          translations: { en: 'Practice' },
          items: ['patterns'],
        },
        {
          label: 'Гайды',
          translations: { en: 'Guides' },
          items: ['guides/accessibility'],
        },
      ],
    }),
  ],
  vite: {
    server: {
      fs: {
        allow: [fileURLToPath(new URL('..', import.meta.url))],
      },
    },
    resolve: {
      alias: {
        '@kit': kit,
        '@docs': docs,
      },
      dedupe: ['react', 'react-dom'],
    },
  },
});
