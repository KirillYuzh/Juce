# Сайт документации

Astro + Starlight, русский и английский. Storybook остаётся источником правды по
компонентам: в доках — смысл, контракты и ссылки на истории, без таблиц пропсов.

## Запуск

```bash
npm run docs:dev      # из корня репозитория
npm run docs:build
npm run docs:preview
```

## Деплой

Сайт живёт на GitHub Pages как project site: `https://kirillyuzh.github.io/Juce/`.
Поэтому сборка для прода берёт base из окружения, локально base — `/`.

```bash
DOCS_BASE=/Juce npm run docs:build
DOCS_BASE=/Juce npm run docs:preview   # http://localhost:4321/Juce/
```

Рядом с сайтом публикуется собранный Storybook: воркфлоу кладёт его в
`docs-site/dist/storybook` и передаёт адрес в `PUBLIC_STORYBOOK_URL`. Без этой
переменной собранный сайт ссылается на `/storybook` своего же домена.

```bash
PUBLIC_STORYBOOK_URL=https://kirillyuzh.github.io/Juce/storybook npm run docs:build
npm run build-storybook -- --output-dir docs-site/dist/storybook
```

Абсолютные ссылки в тексте (`/ru/...`) и `href` у MDX-компонентов дописывает
`remark-base-links.mjs`; без него они уезжают мимо подпапки. Ссылки внутри
Astro-компонентов (hero) берут `import.meta.env.BASE_URL`.

Воркфлоу — `.github/workflows/docs.yml`, запускается на push в `main` (и вручную).
Один раз в настройках репозитория нужно выбрать **Settings → Pages →
Source: GitHub Actions**.

## Устройство

- `src/content/docs/ru/**`, `src/content/docs/en/**` — страницы. Языки живут в
  отдельных папках и совпадают по slug.
- `astro.config.mjs` — сайдбар, локали, алиасы `@kit` (исходники кита) и `@docs`.
- `src/styles/docs.css` — перенос токенов кита в переменные Starlight.
- `src/components/` — острова документации: hero на react-bits, граф слоёв на
  React Flow. Это не компоненты кита и в пакет не попадают.

## Ссылки

- Storybook: `<StoryLink id="primitives-forms--input-values">Поля ввода</StoryLink>`,
  базовый адрес — `PUBLIC_STORYBOOK_URL`, локально `http://localhost:6006`.
  Каждая ссылка открывается в новой вкладке, а текст рядом говорит, что это
  Storybook.
- Между страницами — абсолютный путь с локалью: `/ru/foundations/tokens`.

Поиск — Pagefind от Starlight, строится на `npm run docs:build`.
