# AGENTS.md

Проект: React UI-кит «Juce». Всё, что можно проверить автоматически, закрыто командами из раздела «Проверки».

## Слои

Импорты между слоями контролирует `boundaries/dependencies` из `eslint.config.js`.

| Слой                    | Может импортировать           |
| ----------------------- | ----------------------------- |
| `src/lib`               | `lib`                         |
| `src/data`              | `lib`, `data`                 |
| `src/components/ui`     | `lib`, `ui`                   |
| `src/components/ai`     | `lib`, `ui`, `ai`             |
| `src/components/blocks` | `lib`, `data`, `ui`, `blocks` |
| `src/patterns`          | `lib`, `ui`, `blocks`         |

`src/*.tsx`, `*.stories.tsx` и `*.test.*` не ограничены.

## Согласование

`scripts/` и `.github/workflows/` меняет только человек: агент не правит их по своей инициативе. Если для задачи нужна правка скрипта — сначала покажи план и дифф, дождись прямого разрешения.

## Стили

Компоненты пишутся на Tailwind v4: классы в TSX, `cn` из `lib/cn`, варианты — `cva`, на корне `data-slot`. Имена файлов kebab-case: `button.tsx`, `icon-button.tsx`. CSS-модули не добавляются: их нет ни в `src/components`, ни в `src/patterns/trajectory`. Полный список ролей и утилит — `docs/agent/TAILWIND.md`.

Цвет, радиус, тень и движение — только роли из `src/styles/tailwind.css` (`bg-surface`, `text-muted-foreground`, `rounded-control`, `shadow-card`, `duration-base`). Литералы и палитровые классы (`p-[13px]`, `bg-[#fff]`, `bg-red-500`, `transition-all`, `duration-150`) запрещены правилом `no-tailwind-literal`.

## Запрещено и чем заменять

| Нельзя                                                                              | Можно                                                           |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `const cn = (...)` в модуле                                                         | `import { cn } from '<...>/lib/cn'`                             |
| литерал в Tailwind-классе (`p-[13px]`, `bg-[#fff]`, `bg-red-500`, `transition-all`) | роль из `src/styles/tailwind.css`                               |
| новый `*.module.css` в `src/components` или `src/patterns/trajectory`               | Tailwind-классы в TSX                                           |
| `navigator.clipboard` напрямую                                                      | `useCopy` из `components/ui/clipboard`                          |
| русский литерал в `aria-label` или статусе компонента                               | ключ из `defaultLabels` через `useLabels()`                     |
| `any`                                                                               | точный тип или `unknown` + проверка                             |
| `<T>value` вместо `value as T`                                                      | `as T`                                                          |
| комментарии-оправдания (`workaround`, `hack`, `temporary`, `TODO`)                  | исправить причину или закрепить ограничение типом/тестом/README |
| `skip` / `only` в тестах                                                            | починить причину или удалить тест вместе с кодом                |

## Радиусы

Проп `radius` типизирован: `'xxs' | 'xs' | 's' | 'm' | 'l' | 'pill'`. Число не принимается — только токен. Роли: `--tb-radius-control`, `--tb-radius-surface`, `--tb-radius-popover`, `--tb-radius-chip`, `--tb-radius-switch`, `--tb-radius-avatar`; шкала — `--tb-radius-xxs|xs|s|m|l|pill`.

Вложенный радиус считается сам по формуле из «Your Radius Nesting Guide»: `inner = outer − padding`. Родитель задаёт `--tb-radius-parent` и `--tb-radius-parent-padding`; Button, Input, Textarea, Select и Card берут радиус родителя минус отступ. Если разница не положительна, остаётся собственный радиус компонента. Правило — `nestedRadius` и хук `useNestedRadius` из `lib/radius`, демо — `Blocks/Layout` → Nested radius. Явный `radius` отключает расчёт.

## Темы

Цвет — `data-theme` (`light`, `dark`, `heroui`, `heroui-dark`, тёмные пресеты `ocean`, `dune`, `dusk`, `silk`, `aurora`). Компоненты не ветвятся по имени темы: только `--tb-*`-роли. Класс `.dark` удалён, второй оси для формы нет: радиусы, шрифты и движение — структурные роли в `src/styles/structure.css`. Контракт — `openspec/specs/theming/spec.md`.

Тема ставится до первого кадра: `themeInitScript({ storageKey, defaultTheme })` из `src/styles/theme-script.ts` кладут в `<head>` до стилей, на `<html>` — `suppressHydrationWarning` (сниппет — в README, «SSR и первый кадр»). `ThemeProvider` читает `localStorage` и `defaultTheme`; `color-scheme` — только из CSS.

Нейтрали (поверхности, текст, границы, серая шкала) объявлены один раз через `light-dark()`, без оттенка. Тема задаёт только акценты: `--tb-primary*`, `--tb-accent*`, ссылки. Правило 60-30-10 держит тест токенов.

## Поля

Видимая подпись поля — `placeholder`: в пустом поле он стоит по центру, при фокусе и заполнении уезжает наверх. Отдельный `label` — второй вариант: статичная подпись сверху, placeholder внутри не уезжает. `required` сам добавляет красную звёздочку, `requiredMark={false}` её убирает. Доступное имя берётся из `label`, затем `aria-label`, затем `placeholder`. Контракт — `openspec/specs/forms/spec.md`.

## Проверки

```bash
npm run check                  # typecheck + eslint + ast-grep + фикстуры + css + build:lib + check:pack + тесты + spec
npm run lint:css               # src/styles и вендор: hover только под указателем, тема не в компонентах, радиусы, цвета и отступы только токенами, transition только токенами и без all, без локальных prefers-reduced-motion
npm run lint:rules             # ast-grep по src: литералы в Tailwind-классах, локальные копии cn, запрещённые приёмы
npm run check:pack             # проверка содержимого пакета
npm run check:docs             # доки: локали, ссылки в Storybook, манифест; нужен build-storybook
npm run spec:validate          # openspec validate --all --strict
npm run test:bombadil          # property-based UI-тест чата в Storybook, нужен браузер
```

- Правила: `tools/rules/*.yml`, фикстуры — `tools/rules/fixtures/<id>/{bad,good}`.
- CSS-долг: литералы отступов (`gap`/`padding`/`margin`) закреплены в `tools/css-token-baseline.json`. Ратчет только вниз: новый литерал валит `npm run lint:css`, а `node scripts/check-css.mjs --write-baseline` перезаписывает базу только если долг не вырос (рост — явный `--force`). Типографика держит шкалу в `--tb-type-size-*` и `--tb-type-line-*` (`src/styles/structure.css`); ей пользуются и `Text`, и поля ввода. В ратчет отступов размеры шрифта не входят.
- Пакет отдаёт 4 CSS-входа: `styles.css` (всё, включая шрифты), `styles-core.css` (без `@font-face`), `fonts.css` (только шрифты), `reset.css`. Шрифты не дублируй в core — их режет `scripts/split-fonts.mjs` на сборке.
- Публикация — по тегу через `.github/workflows/release.yml`; версия в `package.json` должна совпадать с тегом (шаг «Version matches tag»), иначе релиз падает.
- Темы и структура: блоки токенов рукописные — цвет и темы в `src/styles/tokens.css`, тёмные пресеты в `src/styles/themes-presets.css`, радиусы/шрифты/движение в `src/styles/structure.css`, список тем — `src/styles/themes.ts`; генератора нет.
- Тесты: `src/**/*.test.{ts,tsx}`, базовая линия — `tools/test-baseline.json`.
- Типы публичного графа: `tsconfig.lib.json` включает `noUncheckedIndexedAccess`. Флаг живёт там, а не в `tsconfig.app.json`, потому что в проверку попадает только то, что уезжает в пакет (`src/index.ts`); вендорные копии в `src/patterns/**` под флаг не попадают. Проверяется в `npm run check` через `build:lib`.
- Тестов стало меньше или появился `skip` — `npm run test` падает. Добавили тесты — `npm run test:update`, чтобы поднять базу.
- `test:bombadil` в `check` не входит: ему нужен живой Storybook и браузер. Подробности — в `docs/runtime.md`.

## Рантайм

Запуск, порты, драйвер Chrome и артефакты — в `docs/runtime.md`. Карта фич — `docs/features.md`.

Сочетания примитивов — Storybook `Blocks` (`Layout`, `Using other libs`). Папки — `src/components/blocks` для готовых блоков и `Layout`, `src/patterns/using-other-libs/{react-bits,antv,jointjs,reactflow}` для сторонних библиотек. В этих разделах только композиция импортированных компонентов: своих компонентов и обёрток над чужими библиотеками там нет. Карточка одна — `Card` (`components/ui/card`); готовые композиции — `DetailCard`, `MediaPanel` и `ServiceCard` в `components/blocks`; отдельных `*Card`-компонентов не заводим. Движение — токены `--tb-duration-*`, `--tb-ease-standard` и одна защита `prefers-reduced-motion` в `src/styles/motion.css`.

Фоны — вендорные `HoloMosaic`, `NeonGlyphs`, `GradientASCII`, `GhostFibers`, `Topography`, `SideRays`, `AeroShards`, компоненты — `TechText`, `ElectricLogo`, `SpecularButton`, `ProfileCard`, `PixelCard`, `SwipeRow`, `TargetCursor` в сторис `src/patterns/using-other-libs/react-bits`: библиотеки вызываются напрямую, без обёрток, а цвета темы передаются цветовыми пропсами, вычисленными через `getComputedStyle` (canvas не понимает `var()`) и приведёнными к hex — часть библиотек парсит их через `fillStyle` и молча игнорирует `oklch`; хук — `lib/use-theme-tokens.ts`; поверх фона и под контентом лежит скрим из `--tb-bg`, иначе текст нечитаем; без скрима показан только `SideRays`, где лучи уходят от текста. Фон можно ставить и на место медиа в карточках (`CardMedia`, `MediaPanel`, `DetailCard`, `mediaPosition="back"`). `AeroShards` рисует через WebGPU (`vgpu`, devDependency): без WebGPU `onError` убирает фон и сцену держит подложка. Новый фон или компонент добавляется так же — вендорный исходник в отдельной папке, прямой вызов в сторис. Компоненты react-bits применяются к нашим компонентам, а не заменяют их: `PixelCard` в `media` у `DetailCard`, `ProfileCard` поверх нашей карточки, `SwipeRow` с нашим контентом, `TargetCursor` над нашими кнопками, `ElectricLogo` с нашим логотипом. Вендорный CSS в папках библиотек (`backgrounds`, `Animations`, `Components`, `Micro`, `TextAnimations`) — исходники библиотек, поэтому правила кита про hover, токены движения и ветвление по теме к нему не применяются. Графы X6, JointJS и React Flow — примеры в `src/patterns/using-other-libs/{antv,jointjs,reactflow}`: библиотеки вызываются напрямую, без обёрток, а SVG-атрибуты не понимают `var()`, поэтому цвета, шрифты и радиусы читает `getComputedStyle` от контейнера, и граф пересоздаётся при смене `data-theme`. Литеральные цвета в атрибутах графа — та же ошибка, что в CSS.

Вкладка code в Storybook показывает полный исходник истории: плагин `.storybook/story-sources.ts` собирает импорты, данные, хелперы и разметку примера. `storySource` (`lib/story-source.ts`) остаётся запасным вариантом, а сложный демо-компонент по-прежнему описывают через `docs.source.code`.

UI-правка без скриншота не готова: приложи PNG из `npm run drive -- screenshot artifacts/<фича>.png`.

## Правило правки

Поправили агента — сначала сделайте ошибку невозможной или автоматической:

1. тип или API, в котором нельзя ошибиться;
2. правило линтера (`tools/rules` или `eslint.config.js`);
3. тест;
4. runtime-проверка;
5. короткая строка прозы здесь — только если ничего выше не подошло.

Добавили проверку — сразу почистите все старые вхождения.

Порядок фикса и запрещённые приёмы — `docs/agent/BUGFIX_PROTOCOL.md`. Факты и пробелы — `docs/agent/HARNESS_AUDIT.md`, карта слоёв — `docs/agent/FEATURE_MAP.md`, журнал правил — `docs/agent/HARNESS_LOG.md`.
