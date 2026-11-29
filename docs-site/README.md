# Сайт документации

Astro + Starlight, русский и английский. Storybook остаётся источником правды по
компонентам: в доках — смысл, контракты и ссылки на истории, без таблиц пропсов.

## Запуск

```bash
npm run docs:dev      # из корня репозитория
npm run docs:build
npm run docs:preview
```

## Устройство

- `src/content/docs/ru/**`, `src/content/docs/en/**` — страницы. Языки живут в
  отдельных папках и совпадают по slug.
- `astro.config.mjs` — сайдбар, локали, алиасы `@kit` (исходники кита) и `@docs`.
- `src/styles/docs.css` — перенос токенов кита в переменные Starlight.
- `src/components/` — острова документации: hero на react-bits, граф слоёв на
  React Flow. Это не компоненты кита и в пакет не попадают.

## Ссылки

- Storybook: `<StoryLink id="primitives-forms--input-values">Поля ввода</StoryLink>`,
  базовый адрес — `PUBLIC_STORYBOOK_URL`, по умолчанию `http://localhost:6006`.
- Между страницами — абсолютный путь с локалью: `/ru/foundations/tokens`.

Поиск — Pagefind от Starlight, строится на `npm run docs:build`.
