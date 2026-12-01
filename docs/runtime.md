# Рантайм для агента

Всё, что нужно, чтобы запустить приложение и проверить изменение руками или из CLI.

## Запуск

| Что            | Команда                                                | Адрес                 |
| -------------- | ------------------------------------------------------ | --------------------- |
| Демо           | `npm run dev`                                          | http://localhost:5173 |
| Storybook      | `npm run storybook`                                    | http://localhost:6006 |
| Собранное демо | `npm run build && npx vite preview --outDir dist-demo` | http://localhost:4173 |

Маршруты демо: `#/` — главная, `#/assistant` — ассистент. Учётных записей, бэкенда и тестовых пользователей нет. Весь контент лежит в `src/data`, изображения — в `public`. Storybook: `Prebuilt` — готовые композиции из публичного API (`Detail card`, `Media panel`, `Layout`, `Using other libs`).

## Темы

Блоки токенов рукописные: цвет и темы (`data-theme`) — `src/styles/tokens.css`, тёмные пресеты — `src/styles/themes-presets.css`, структурные роли — `src/styles/structure.css`, список значений — `src/styles/themes.ts`. Генератора нет.

Движение: защита `prefers-reduced-motion` объявлена один раз в `src/styles/motion.css`. Проверить — DevTools → Rendering → Emulate CSS `prefers-reduced-motion: reduce`.

Фоны и графы: фоны и компоненты react-bits получают цвета темы через `getComputedStyle` и пересчитывают их при смене `data-theme`; примеры графов (X6, JointJS, React Flow) делают то же самое. Проверить — Storybook `Prebuilt/Using other libs/react-bits`, `Prebuilt/Using other libs/antv`, `Prebuilt/Using other libs/jointjs` и `Prebuilt/Using other libs/reactflow`, переключатель темы в тулбаре; `AeroShards` требует WebGPU и без него показывает сцену без фона, `PixelCard`/`ProfileCard`/`SwipeRow`/`TargetCursor` работают без WebGL.

## Драйвер

Драйвер говорит с Chrome по CDP и не тянет браузерных зависимостей.

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/juce-cdp \
  --no-first-run \
  about:blank
```

```bash
npm run drive -- open '#/assistant'
npm run drive -- exists 'textarea'
npm run drive -- click 'button[aria-label^="Отправить"]'
npm run drive -- wait '[data-message-id]'
npm run drive -- text '[data-message-id]'
npm run drive -- viewport 390 844
npm run drive -- screenshot artifacts/assistant-mobile.png
```

Команды: `open`, `url`, `click`, `type`, `text`, `attr`, `exists`, `wait`, `viewport`, `eval`, `screenshot`. Флаги: `--port`, `--base`, `--timeout`.

Драйвер понимает и демо (`#/...`), и Storybook (`--base http://localhost:6006` и путь `iframe.html?id=...`).

## Визуальная регрессия

`scripts/visual.mjs` снимает экраны в Chrome по CDP и сравнивает с базовыми линиями через `pixelmatch`. Список шотов фиксирован в скрипте, а темы читаются из `src/styles/themes.ts`: новая тема сама добавляет шот `buttons-<тема>`.

```bash
npm run build-storybook
python3 -m http.server 6006 --directory storybook-static &
npm run test:visual          # сравнить, упасть при расхождении > 0.2% пикселей
npm run test:visual:update   # перезаписать базовые линии
```

Базовые линии — `tests/visual/baseline/`, диффы и актуальные снимки при провале — `artifacts/visual/` (папка в `.gitignore`). `--only <подстрока>` гоняет часть шотов, `--themes` проверяет только роли `--tb-*` и контраст в браузере. Скрипт сам поднимает Chrome на порту 9223 (`--no-launch` — подключиться к уже открытому).

CI-джоба `visual` в `.github/workflows/check.yml` идёт на `ubuntu-latest` с предустановленным Chrome. Базовые линии сняты на том же ubuntu-образе; пересобрать их можно вручную: Actions → `visual-baselines` → Run workflow (артефакт `visual-baseline` кладётся в `tests/visual/baseline/`). Локальный прогон на macOS сравнивай только с локальными базовыми линиями, в CI они linux.

## Bombadil

Property-based фаззинг UI. Спека `bombadil/chat.spec.ts` проверяет, что строки списка чатов не выходят за границы списка и страница не получает горизонтальный скролл. Это регрессия на сдвиг строки вправо при выборе.

```bash
npm run test:bombadil                # поднимет Storybook на 6006 и прогонит 45 секунд
npm run test:bombadil -- --no-server # если Storybook уже запущен
BOMBADIL_URL=... npm run test:bombadil
```

В `npm run check` не входит: нужен браузер и живой Storybook, прогон дольше юнит-тестов. Запускай перед PR, который трогает чат.

## Артефакты

Скриншоты и видео складывай в `artifacts/` (папка в `.gitignore`). Прикладывай их к каждой правке UI: ревью идёт по артефактам, а не по диффу.

## Публикация

`release.yml` запускается по тегу `v<версия>` и публикует пакет из окружения `prod`. Секрет `NPM_TOKEN` в этом окружении должен быть токеном **Automation** (classic) или Granular с включённым `Bypass two-factor authentication`: обычный Publish-токен требует OTP и падает с `EOTP` уже после подписи provenance.

```bash
# после обновления секрета: перезапустить упавший ран, тег уже стоит
gh run rerun <id> --failed
```
