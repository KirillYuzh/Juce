# FEATURE_MAP

Карта слоёв и фич `juce-ui`. Один раздел = один слой/фича: назначение, каталог, точки входа, основные типы, где тесты. Все пути проверены по репозиторию.

Общая точка входа пакета — `src/index.ts` (357 строк): реэкспорт публичных компонентов и типов, плюс `import './styles/index.css'`. Демо-страницы и паттерны в публичный пакет **не** входят — это Storybook-материал.

## `ui` — примитивы

- Назначение: базовые контролы и контейнеры кита.
- Каталог: `src/components/ui/`.
- Подпапки: `AlertDialog`, `Card`, `ColorPicker`, `DescriptionList`, `Dialog`, `FileUpload`, `Image`, `Layout`, `List`, `Page`, `Pagination`, `PhotoGallery`, `Section`, `Shimmer`, `StateMessage`, `Table`, `ThemePicker`, `ThemeProvider`, `ThemeScope`, `Timeline`, `Toast`, `Typography`, `charts`, `code-block`, `date-picker`.
- Отдельные файлы: `Button.tsx`, `Carousel.tsx`, `Collapsible.tsx`, `Display.tsx`, `Feedback.tsx`, `Fields.tsx`, `HoverCard.tsx`, `Icon.tsx`, `Navigation.tsx`, `Questionnaire.tsx`, `Resizable.tsx`, `Sidebar.tsx`, `clipboard.ts`, `icons.ts`.
- Точки входа: реэкспорт в `src/index.ts`; у **каждой** подпапки свой `index.ts` (25 штук, включая `Card`, `ColorPicker`, `charts`, `code-block`, `date-picker`). Сторис `*.stories.tsx` рядом.
- Основные типы: `ButtonProps`, `CardProps`/`CardTone`/`CardMediaPosition`, `CheckboxProps`/`InputProps`/`SelectProps`/`TextareaProps` (`Fields`), `TableColumn`/`TableProps`/`TableValueColumn`, `StateMessageProps`/`StateMessageTone`, `TextProps`/`TextSize`/`TextTone`, `DialogProps`/`DialogSize`, `ToastOptions`/`ToastTone`, `RadiusValue` (`lib/radius`).
- Тесты: colocated `*.test.tsx`. Примеры: `Table/Table.test.tsx:223` (пустое состояние), `ColorPicker/ColorPicker.test.tsx`, `charts/*.test.tsx`, `clipboard.test.tsx`.

## `ui/charts` — графики

- Назначение: SVG-графики на общем каркасе.
- Каталог: `src/components/ui/charts/`.
- Общий каркас — `ChartParts.tsx` (519 строк): `ChartSurface` (поверхность) и `ChartFrame` (оси/сетка/легенда/тултип). Его используют `AreaChart` (153 строки), `LineChart` (91), `BarChart` (254).
- `PieChart` (155 строк) — отдельный: у него нет осей и сетки, общий каркас не подходит.
- Точки входа: `src/components/ui/charts/index.ts` → `export *` в `src/index.ts`; сторис `*.stories.tsx` рядом.
- Тесты: `AreaChart.test.tsx`, `LineChart.test.tsx`, `BarChart.test.tsx`, `PieChart.test.tsx`, `chartUtils.test.ts`.

## `ai` — паттерны ассистента/чата

- Назначение: строительные блоки AI-интерфейсов (сообщения, ввод, цитаты, трейсы, markdown).
- Каталог: `src/components/ai/`.
- Файлы: `Chat.tsx`, `ChatLayout.tsx`, `ChatList.tsx`, `InlineCitation.tsx`, `Markdown.tsx`, `Message.tsx`, `MessageScroller.tsx`, `PromptInput.tsx`, `Reasoning.tsx`, `Sources.tsx`, `StackTrace.tsx`, `Suggestion.tsx`, `Task.tsx`, `Trace.tsx`; демо/хелперы `chat-demo.ts`, `chat-retry.ts` (`planRetry` возвращает `{ messages: messages.slice(0, index) }`, без поля `prompt`).
- Точки входа: реэкспорт в `src/index.ts` глубокими путями (`./components/ai/Chat` и т.д.). **Своего `index.ts` у слоя нет** (см. открытый пункт в разделе 5 `HARNESS_AUDIT.md`).
- Основные типы: `ChatProps`/`ChatMessage`, `ChatListProps`/`ChatListItem`, `ChatLayoutProps`/`ChatSidebarSide`, `PromptInputProps`/`PromptInputPayload`/`PromptInputStatus`, `MarkdownProps`/`MarkdownComponents`, `MessageAlign`/`BubbleVariant`, `CitationSource`/`InlineCitationSourceProps`, `TraceStatus`, `TaskStatus`/`TaskStep`, `StackFrame`/`StackTraceProps`.
- Тесты: `Chat.test.tsx`, `ChatList.test.tsx`, `Markdown.test.tsx`, `Message.test.tsx`, `MessageScroller.test.tsx`, `InlineCitation.test.tsx`, `PromptInput.test.tsx`, `Reasoning.test.tsx`, `Sources.test.tsx`, `StackTrace.test.tsx`, `Task.test.tsx`, `chat-retry.test.ts`. Property-тест чата — `npm run test:bombadil` (нужен живой Storybook + браузер, в `check` не входит).

## `prebuilt` — готовые композиции карточек

- Назначение: предсобранные карточки на базе `Card`, чтобы не заводить отдельные `*Card`.
- Каталог: `src/components/prebuilt/`.
- Файлы: `DetailCard.tsx`, `MediaPanel.tsx`, `ServiceCard.tsx`, `Prebuilt.module.css`, `index.ts`.
- Точки входа: `src/components/prebuilt/index.ts` → реэкспорт в `src/index.ts`.
- Основные типы: `DetailCardProps`/`DetailCardMeta`, `MediaPanelProps`/`MediaPanelLink`, `ServiceCardProps`.
- Тесты: покрытия `*.test.*` в каталоге нет; поведение проверяется через страницы/сторис. Сторис: `DetailCard.stories.tsx`, `MediaPanel.stories.tsx`, `ServiceCard.stories.tsx`.

## `blocks` — шапка и подвал

- Назначение: крупные блочные секции страницы.
- Каталог: `src/components/blocks/`.
- Файлы: `Header.tsx`, `Footer.tsx` (+ `*.module.css`, сторис).
- Точки входа: `src/index.ts` → `./components/blocks/Header`, `./components/blocks/Footer`.
- Основные типы: `HeaderProps`, `FooterProps`.
- Тесты: `Header.test.tsx`; `Footer.tsx` покрыт сторисом `Footer.stories.tsx`.

## `data` — статические данные

- Назначение: контент для блоков/страниц (навигация, футер).
- Каталог: `src/data/`.
- Файлы: `home.ts` (`NavItem`, `homeNav`), `footer.ts` (`FooterGroup`, `FooterSection`).
- Точки входа: типы реэкспортируются в `src/index.ts` (`export type { NavItem } from './data/home'`, `export type { FooterGroup, FooterSection } from './data/footer'`).
- Тесты: отдельных тестов нет — данные декларативны.

## `lib` — утилиты и хуки

- Назначение: общие примитивы без React-компонентов.
- Каталог: `src/lib/` (28 файлов).
- Модули: `cx.ts`, `clamp.ts`, `radius.ts`, `date.ts`, `url.ts`, `link.ts`, `focus.ts` (`FOCUSABLE`/`focusablesWithin`), `file-accept.ts` (`matchesAccept`/`partitionFiles`, общий для `FileUpload` и `PromptInput`), `format-bytes.ts` (`formatBytes`, один формат размера), `modal-layer.ts` (`registerModalLayer`/`getModalLayer` — тост живёт в верхнем открытом `<dialog>`), `scroll-lock.ts`, `story-source.ts`, `use-id.ts` (`useDomId`), `use-theme-tokens.ts` (`useThemeTokens`/`readThemeTokens`, canvas-hex-зонд), `use-controllable-state.ts`, `use-dismiss.ts` (причина `escape`/`outside`), `use-roving-focus.ts`, `labels.tsx` (`defaultLabels`/`LabelsProvider`/`useLabels`, один словарь сгенерированных имён и статусов).
- Точки входа: `radiusStyle`/`RadiusValue`, `LinkRenderer`/`LinkRendererProps` и `defaultLabels`/`LabelsProvider`/`useLabels` реэкспортируются в `src/index.ts`; остальное — внутренние импорты.
- Тесты: почти у каждого модуля парный `*.test.ts` (`clamp.test.ts`, `radius.test.ts`, `date.test.ts`, `url.test.ts`, `focus.test.ts`, `use-id.test.ts`, `use-controllable-state.test.ts`, `use-dismiss.test.ts`, `use-roving-focus.test.ts`, `scroll-lock.test.ts`, `story-source.test.ts`). Отдельного `cx.test.ts` нет — `cx` проверяется через компоненты.

## `prebuilt/pages` — демонстрационные страницы

- Назначение: готовые экраны в документации `Primitives/Page` (`/docs/primitives-page--docs`), в пакет не входят.
- Каталог: `src/components/prebuilt/pages/`.
- Файлы: `repo/repo.data.ts`, `bank/bank.data.ts`, `profile/profile.data.ts`, `studio/studio.data.ts` (данные), `Page.stories.tsx` (композиции в `render`), `pages.module.css`. Отдельных компонентов-страниц нет: вкладка Code показывает реальные `List`, `Table`, `Card`, `Button`.
- Точки входа: только сторис `src/components/prebuilt/pages/Page.stories.tsx`; в `src/index.ts` не экспортируются.
- Слои: `prebuilt` может импортировать `lib`, `ui`, `ai` (`eslint.config.js`).
- Тесты: отдельных нет — страницы проверяются гейтами и визуально.

## `prebuilt/layout` — композиция примитивов

- Назначение: показать сочетания примитивов (сетки, формы, кнопки) без своих компонентов.
- Каталог: `src/components/prebuilt/Layout.stories.tsx`.
- Файлы: `Layout.stories.tsx` (одна сторис-страница, `Prebuilt/Layout`).
- Точки входа: только Storybook. В `src/index.ts` не входит.
- Правило: в `Prebuilt/Layout` только композиция импортированных компонентов, своих обёрток нет (`AGENTS.md`).
- Тесты: отдельных нет — это витрина.

## `patterns/using-other-libs` — вендорные библиотеки без обёрток

- Назначение: показать сторонние библиотеки (react-bits, AntV X6, JointJS, React Flow) поверх компонентов кита.
- Каталог: `src/patterns/using-other-libs/`.
- Storybook: `Prebuilt/Using other libs`.
- Подкаталоги:
  - `antv/` — `Antv.stories.tsx` (X6);
  - `jointjs/` — `JointJs.stories.tsx`;
  - `reactflow/` — `ReactFlow.stories.tsx` (+ `ReactFlow.module.css`);
  - `react-bits/` — `HoloMosaic.tsx`, `ReactBitsAnimations.stories.tsx`, `Cards/{Cards,Backgrounds}.stories.tsx`, `backgrounds/{AeroShards,GhostFibers,GradientASCII,NeonGlyphs,SideRays,Topography}`, `TextAnimations/TechText`, `Components/{PixelCard,ProfileCard,SpecularButton}`, `Animations/{ElectricLogo,TargetCursor}`, `Micro/SwipeRow`.
- Точки входа: только Storybook. В `src/index.ts` не входит.
- Исключения (важно):
  - **Вендорные копии не дедуплицируются** — это исходники библиотек, живущие каждый в своей папке.
  - **Библиотеки вызываются напрямую**, без обёрток; прямой импорт `@antv/*`/`@joint/*` вне `using-other-libs` запрещён `no-restricted-imports` в `eslint.config.js`.
  - **Цвета темы передаются цветовыми пропсами**, снятыми через `getComputedStyle` и приведёнными к hex: canvas/esm-библиотеки не понимают `var()`/`oklch` (см. `src/lib/use-theme-tokens.ts`). Поверх фона и под контентом — скрим из `--tb-bg`, иначе текст нечитаем.
  - Правила кита про hover, токены движения и ветвление по теме **не применяются** к вендорному CSS в папках библиотек (см. `VENDOR_CSS` в `scripts/check-css.mjs`).
- Основные типы: типы вендорных компонентов импортируются из библиотек; собственных публичных типов слой не объявляет.
- Тесты: отдельных нет; проверка — живой Storybook. Графы пересоздаются при смене `data-theme`, цвета читаются через `getComputedStyle` контейнера.

## Сводка по тестам и сторис

- Тестовые файлы: 70 (`find src -name '*.test.ts*'`), сторис: 68 (`find src -name '*.stories.tsx'`).
- Тесты colocated рядом с кодом; baseline `tools/test-baseline.json` = 537 тестов / 1130 проверок.
- Глобальные настройки Storybook (`tags: ['autodocs']`, `layout: 'centered'`) заданы один раз в `.storybook/preview.tsx`; в файлах `*.stories.tsx` их не дублируют. Исключения по вёрстке — `layout: 'fullscreen'` (11) и `layout: 'padded'` (9) — остаются локально.
- Рантайм, порты и драйвер Chrome — `docs/runtime.md`; карта фич — `docs/features.md`.
