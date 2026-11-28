# HARNESS_AUDIT — фаза 0

Дата: 2026-11-28. Источник всех фактов — вывод команд в репозитории `experimental` на ветке `develop` (HEAD `0dd79a5`). Ничего не выдумано: числа ниже взяты из фактического прогона гейтов.

## 1. Инвентарь

- Один npm-пакет: `name = juce-ui`, `version 0.5.0`, `"type": "module"` (ESM); `engines.node = ^22.12.0 || ^24.0.0 || >=26.0.0`; `packageManager = npm@10.9.0`; в devDependencies `@types/node ^22.20.7`, в `bugs` задан `url`.
- Публичные точки входа (`exports`): `.`, `./styles.css`, `./reset.css`, `./package.json`.
- Сборка библиотеки: `build:lib` = `vite build --config vite.lib.config.ts` + `tsc -p tsconfig.lib.json` + `scripts/fix-declarations.mjs` + `scripts/copy-reset.mjs`; в `vite.lib.config.ts` `sourcemap: false` (в `dist` нет `.map`, `sourceMappingURL` в `juce-ui.js` — 0). Демо-сборка: `build` = `tsc -b && vite build`.
- Тесты: vitest через обёртку `scripts/run-tests.mjs` (ratchet по baseline). 65 файлов `*.test.{ts,tsx}`.
- Storybook 10 (`storybook`, `build-storybook`), 68 файлов `*.stories.tsx`.
- OpenSpec: `openspec/` (`config.yaml`, `specs/{components,examples,forms,motion,theming}`), гейт `spec:validate`.
- Слои и правила импортов — `eslint.config.js`, плагин `eslint-plugin-boundaries`, правило `boundaries/dependencies` (default `disallow`):

| Слой       | Каталог                   | Разрешено импортировать                                              |
| ---------- | ------------------------- | -------------------------------------------------------------------- |
| `lib`      | `src/lib`                 | `lib`                                                                |
| `data`     | `src/data`                | `lib`, `data`                                                        |
| `ui`       | `src/components/ui`       | `lib`, `ui`                                                          |
| `ai`       | `src/components/ai`       | `lib`, `ui`, `ai`                                                    |
| `prebuilt` | `src/components/prebuilt` | `lib`, `ui`, `prebuilt`                                              |
| `blocks`   | `src/components/blocks`   | `lib`, `data`, `ui`, `prebuilt`, `blocks`                            |
| `patterns` | `src/patterns`            | `lib`, `ui`, `prebuilt`                                              |
| `pages`    | `src/pages`               | `lib`, `data`, `ui`, `prebuilt`, `ai`, `blocks`, `patterns`, `pages` |

Дополнительно (`eslint.config.js`): `@typescript-eslint/no-explicit-any: error`, `consistent-type-assertions: as`, `react-hooks/*: error`; в `src/components/**` и `src/pages/**` запрещён прямой импорт `@antv/*` и `@joint/*`; в тестах запрещены `skip`/`only`/`xit`/`fit` и аналоги.

## 2. Гейты и фактический результат

CI — `.github/workflows/check.yml`: checkout → setup-node (Node 22, cache npm) → `npm ci` → `npm run check` → `npm run build`. Дублирующих `npm run build:lib` и ad-hoc `node -e` нет — их покрывает `check`.

`npm run check` = `typecheck && lint && lint:rules && rules:test && lint:css && build:lib && check:pack && test && spec:validate`.

Прогон (хвосты вывода):

- `npm run typecheck` — чисто, вывода об ошибках нет (`tsc --noEmit -p tsconfig.app.json`).
- `npm run lint` — чисто (`eslint .`), без замечаний.
- `npm run lint:rules` — чисто (`ast-grep scan --config sgconfig.yml --error src`).
- `npm run rules:test`:
  ```
  ✓ правила: 4 правил ast-grep с фикстурами, 27 проверок срабатывают на нарушении и молчат на корректном коде
  ```
- `npm run lint:css`:
  ```
  ✓ css: hover под указателем, тема только данными, радиусы, цвета и отступы только токенами, движение на токенах, защита движения в одном месте
  ✓ css-правила: 6 проверок срабатывают на нарушении
  ```
- `npm run test`:
  ```
  ✓ тесты: 436 (минимум 436), проверок 914 (минимум 914)
  ```
- `npm run spec:validate`:
  ```
  ✓ spec/components
  ✓ spec/examples
  ✓ spec/forms
  ✓ spec/motion
  ✓ spec/theming
  Totals: 5 passed, 0 failed (5 items)
  ```

Расхождения с ожиданиями из задания — писать фактическое:

| Показатель       | Ожидалось | Фактически                                                                                                                                          |
| ---------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Тесты            | 434       | **436**                                                                                                                                             |
| Проверки         | 911       | **914**                                                                                                                                             |
| ast-grep-правила | 4         | **4** (`no-direct-clipboard`, `no-local-cx`, `no-workaround-comment`, `no-workaround-comment-css`; фикстуры `tools/rules/fixtures/<id>/{bad,good}`) |
| CSS-правила      | 5         | **6**                                                                                                                                               |

Baseline `tools/test-baseline.json` = `{"tests": 436, "assertions": 914}` — совпадает с фактическим прогоном.

## 3. Pattern census (только проверенное)

### CSS-токены

- Источник истины структуры: `src/styles/structure.css` — `--tb-space-1…32` (строки 23–35), `--tb-radius-*` (строки 3–15), `--tb-font-*` (строки 37–42), движение `--tb-ease-*`/`--tb-duration-*` (строки 48–55).
- Цвет: `src/styles/tokens.css` (например `--tb-bg` строка 5, `--tb-text-primary` строка 15) и `src/styles/themes-presets.css`.
- Область CSS-ratchet (`SIZE_PROP` в `scripts/check-css.mjs`) — **только отступы**: `gap`, `row-gap`, `column-gap`, `padding*`, `margin*` против `--tb-space-*`. Цвет, hover, тема, радиусы и движение проверяются тем же скриптом отдельными правилами, но в baseline не входят.
- `tools/css-token-baseline.json` — **31 файл / 219 записей**, все ключи — отступы (напр. `Chat.module.css`, `ChatList.module.css`, `InlineCitation.module.css`): `gap` — **97**, `padding` — **77** шорткатом + 20 вариантов (`padding-left/top/right/bottom/block/inline-start`), `margin` — **7** + 18 вариантов. Режим `--write-baseline`; ratchet только вниз.
- Область отступов: `src/components/**` и `src/pages/**` плюс закреплённые литеральные файлы (`src/styles/utilities.css`, теперь и `src/styles/global.css` — упакованный CSS с единственной записью `margin: -1px`). `src/patterns/**` в область не входит (витрина/вендор, в пакет не уезжает).
- Типографика **намеренно вне правила**: токенов размера шрифта в ките нет, `--tb-font-*` — только семейства. Литеральные `font:` — **130** всего, **126** вне `using-other-libs` — не проверяются; для закрытия нужен токен размера и решение по канонической шкале (см. вопросы).

### id: `useDomId` против сырого `useId()`

- `src/lib/use-id.ts:3-5` — `useDomId()` = `useId().replace(/:/g, '')`.
- Сырой `useId()`: **15** вхождений вне `lib` плюс 1 в самом `use-id.ts` (`grep -rn "useId()" src`) — файлы: `SwipeRow.tsx:146`, `FileUpload.tsx:67`, `Fields.tsx:102,312,528`, `Questionnaire.tsx:308`, `Toast/ToastProvider.tsx:136`, `Dialog/Dialog.tsx:164,186`, `date-picker/Popover.tsx:54`, `date-picker/Calendar.tsx:78`, `Sidebar.tsx:73,183`, `Feedback.tsx:15`, `Chat.tsx:82`.
- `useDomId`: **19** использований (`grep -rn useDomId src | grep -v use-id.ts | wc -l`).
- Итог: две параллельные стратегии генерации id; сырой `useId()` оставляет `:` в id, что ломает CSS/`aria-controls`-селекторы и расходится с `useDomId`.

### Цветовые парсеры / canvas-зонд

- `src/lib/use-theme-tokens.ts`: `toHex()` читает токен через скрытый `span` + `getComputedStyle`, прогоняет через `canvas.getContext('2d')` → `fillStyle`/`getImageData` → hex, кэш `hexCache`. Причина зафиксирована в комментарии: canvas/esm-библиотеки не понимают `var()`/`oklch`.
- `src/components/ui/ColorPicker/ColorPicker.tsx` — экспортирует `normalizeHex` (см. `src/index.ts`).
- Вендорные потребители, которые сами разбирают цвет: `Animations/ElectricLogo/ElectricLogo.tsx`, `Animations/TargetCursor` (через stories), `Components/{PixelCard,ProfileCard,SpecularButton}.tsx`, `Micro/SwipeRow/SwipeRow.tsx`, `TextAnimations/TechText/TechText.tsx`, `backgrounds/{AeroShards,GhostFibers,GradientASCII,NeonGlyphs,SideRays,Topography}.tsx`, `HoloMosaic.tsx`, а также сторис `Cards/Cards.stories.tsx`, `Cards/Backgrounds.stories.tsx`, `ReactBitsAnimations.stories.tsx`.

### Пустые состояния

- `StateMessage` экспортируется (`src/index.ts`, `src/components/ui/StateMessage/index.ts`) — но `grep -rn StateMessage src | grep -v StateMessage/` не даёт ни одного потребителя.
- Локальные реализации:
  - `src/components/ai/Chat.tsx:39-41` — пропсы `emptyTitle`/`emptyText`/`emptyState`; рендер `styles.empty`/`emptyTitle`/`emptyText` в `Chat.tsx:114-116`.
  - `src/components/ai/ChatList.tsx:304` — `<p className={styles.hint}>{needle ? 'Ничего не найдено' : emptyText}</p>`; пропс `emptyText` объявлен `ChatList.tsx:31`.
  - `src/components/ui/Table/Table.tsx:50,95,286-287` — пропс `empty = 'Нет данных'`, рендер `td.empty`; тест `Table.test.tsx:223,230`.
- Итог: три локальных варианта пустого состояния против уже существующего `StateMessage`.

### Графики: `AreaChart` / `LineChart`

- `src/components/ui/charts/AreaChart.tsx` — 298 строк; `LineChart.tsx` — 253.
- Оба импортируют идентичный набор из `ChartParts` (`CHART_TABLE_ROW_LIMIT`, `ChartDataTable`, `ChartGrid`, `ChartLegend`, `ChartTooltip`, `ChartXAxis`) и из `chartUtils` (`labelStep`, `linePath`, `lineScale`, `paletteColor`, `plotSize`, `pointerIndex`, `seriesColors`, `toNumber`, `usePlotWidth`, `valueExtent`, `valueTicks`, `xAxisMinGap`, типы). Отличия — `fill`/`AreaFill` и `stacked` у Area, `dots` у Line.
- Итог: почти одинаковый каркас; пересечение блоков высокое, `AreaChart` ≈ `LineChart` + заливка/стек.

## 4. Smell census

- `: any` / `as any` / `<any>` в `src`: **0** (`grep -rnE ': any\b|as any\b|<any>'` → 0). Единственное вхождение слова `any` — строка в тексте сторис `Page/Page.stories.tsx:240` (`'Строгий режим без any'`), не тип.
- `@ts-ignore` / `@ts-expect-error` / `@ts-nocheck`: **0**.
- `TODO` / `FIXME` / `HACK` в `src`: **0**.
- Файлы > 500 строк (`find src -name '*.tsx' | xargs wc -l | sort -rn`): почти все крупные — вендорные или сторис:
  - `patterns/using-other-libs/react-bits/backgrounds/AeroShards/AeroShards.tsx` — 2404
  - `.../backgrounds/Topography/Topography.tsx` — 1691
  - `patterns/using-other-libs/antv/Antv.stories.tsx` — 1341
  - `.../backgrounds/GhostFibers/GhostFibers.tsx` — 1192
  - `.../TextAnimations/TechText/TechText.tsx` — 1157
  - `.../Animations/ElectricLogo/ElectricLogo.tsx` — 1126
  - `.../backgrounds/NeonGlyphs/NeonGlyphs.tsx` — 1119
  - `.../backgrounds/GradientASCII/GradientASCII.tsx` — 954
  - `patterns/using-other-libs/react-bits/HoloMosaic.tsx` — 878
  - `components/ui/Page/Page.stories.tsx` — 789
  - `patterns/layout/Layout.stories.tsx` — 773
  - `patterns/using-other-libs/jointjs/JointJs.stories.tsx` — 726
  - `.../Components/PixelCard/PixelCard.tsx` — 676
  - `components/ai/Chat.stories.tsx` — 620

  Крупные файлы — вендор и сторис; среди «настоящего» кода кита таких нет (самые большие — вендорные копии, которые по правилам проекта не дедуплицируются).

## 5. Ранжированный список пробелов

1. **Отступы: ratchet есть, долг не уменьшается** — 219 литералов отступов в 31 файле узаконены baseline (`tools/css-token-baseline.json`), ratchet держит только «не расти». Отдельно **типографика без токена размера**: 126 литеральных `font:` вне вендора не проверяются вовсе.
2. **Две шкалы типографики** — `.tb-h1…xs`/`.tb-text-*` в `src/styles/global.css` и компонент `Typography` (`src/components/ui/Typography`) сосуществуют; не зафиксировано, какая каноническая.
3. **Две стратегии id** — 15 сырых `useId()` против 19 `useDomId`; сырые оставляют `:` и ломают селекторы/`aria-*`.
4. **Расползшийся разбор цвета** — canvas-зонд в `use-theme-tokens.ts`, `normalizeHex` в `ColorPicker` и собственный парсинг в каждом вендорном компоненте/сторис; нет единой точки.
5. **`StateMessage` не используется** — три локальных пустых состояния (`Chat`, `ChatList`, `Table`) при готовом экспортируемом компоненте.
6. **Дублирование `AreaChart`/`LineChart`** — 298/253 строки с идентичными импортами и почти идентичным каркасом.
7. **Расхождение веток `main`/`develop`** — на `origin/main` есть `.github/workflows/release.yml` и `scripts/split-fonts.mjs`, которых нет в `develop`; публичные подпути расходятся (см. вопросы).
8. **`ai` без `index.ts`** — `src/components/ai` импортируется в `src/index.ts` глубокими путями, тогда как `ui`/`prebuilt` дают `index.ts`; несогласованность точки входа слоя.

## 6. Вопросы к пользователю

1. **Стратегия веток `main` vs `develop`.** `git --no-pager ls-tree --name-only origin/main .github/workflows/ scripts/` показал на `main` `release.yml` и `split-fonts.mjs`; в `develop` их нет. В `main` также подпути `./fonts.css`/`./styles-core.css` (по заданию), в `develop` `package.json` `exports` их не содержит. Какая ветка источник истины для протоколов и куда должны идти правки упаковки?
2. **Каноническая шкала типографики.** `.tb-*`-классы в `src/styles/global.css` или компонент `Typography`? От этого зависит, что считать допустимым и что удалять.
3. **Можно ли вводить `knip`** как гейт неиспользуемых экспортов? Сейчас `StateMessage` — ровно такой случай, и статический детектор поймал бы его сам.

## 7. Статус на 2026-11-28

Закрыто после правок в рабочем дереве (сверено с фактическим состоянием):

- **Упаковка**: `engines.node = ^22.12.0 || ^24.0.0 || >=26.0.0`, `packageManager = npm@10.9.0`, `@types/node ^22.20.7`, `bugs.url`; `package-lock.json` синхронизирован, peerDependencies react/react-dom `>=18` → `>=19`.
- **CI**: `check.yml` сокращён до checkout → setup-node (22, cache npm) → `npm ci` → `npm run check` → `npm run build`; дубли `build:lib` и `node -e` убраны.
- **Sourcemap**: `vite.lib.config.ts` → `sourcemap: false`; в `dist` 0 `.map`, `sourceMappingURL` — 0.
- **TS-окружение**: `tsconfig.app.json` `types = ["vite/client", "node"]`.
- **CSS-ratchet по отступам**: `SIZE_PROP` = `gap`/`grid-gap`/`row-gap`/`column-gap`/`padding*`/`margin*` (без учёта регистра) против `--tb-space-*`; baseline 31 файл / 219 записей (включая упакованный `src/styles/global.css`; `src/patterns/**` вне области), `--write-baseline` только вниз, при росте отказ без `--force`; `--test` — 6 кейсов, фикстуры закрепляют `margin: 9px`, `row-gap: 0.5rem`, `margin-inline-start: 12px`, `grid-gap: 6px`.
- **Два логических бага**: `planRetry` (`src/components/ai/chat-retry.ts`) делает `messages.slice(0, index)`, мёртвое поле `prompt` удалено (модуль не в публичном `src/index.ts`); `src/lib/use-controllable-state.ts` синхронизирует `inner` с контролируемым `value` через `useEffect`. Закрыты регрессионными тестами; baseline 434 → 436 тестов (911 → 914 проверок).

Открыто:

- Merge `main`/`develop`: на `main` есть `release.yml` и `split-fonts.mjs`, в `develop` — нет.
- Версия расходится: `0.5.0` против `0.6.0`.
- Публичные подпути `./fonts.css`/`./styles-core.css` — есть только на `main`.
- Типографика без токенов размера шрифта и без решения по канонической шкале (`.tb-*` vs `Typography`).
- Дублирование `AreaChart`/`LineChart`.
- `useId` (15) против `useDomId` (19).
- `StateMessage` без потребителей.
- `knip` как гейт неиспользуемых экспортов не введён.

## Созданные в этой задаче файлы

- `docs/agent/HARNESS_AUDIT.md` (этот файл)
- `docs/agent/BUGFIX_PROTOCOL.md`
- `docs/agent/FEATURE_MAP.md`
- `docs/agent/HARNESS_LOG.md`

В этой задаче изменялись только файлы `docs/agent/*`. `AGENTS.md`, `src/**`, `scripts/**`, `package.json`, `vite.lib.config.ts` и существующие `docs/*.md` не трогались; их изменения в рабочем дереве внесены ранее и не этой задачей. Коммитов нет.
