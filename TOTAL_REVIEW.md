# Тотальный ревью Juce

Дата: 2026-12-15. Объект: `juce-ui` 0.6.2 — React UI-кит без headless-зависимостей (свои хуки вместо Radix), Tailwind v4, Storybook, 85 тестовых файлов, ~34k строк. Референс: [shadcn-ui/ui](https://github.com/shadcn-ui/ui).

Метод: пять независимых read-only субагентов по срезам (оверлеи и формы; display/layout/charts; `src/lib` + токены; AI/blocks/prebuilt; сборка/пакет/гейты/доки). После этого ключевые находки сверены чтением кода. Ничего не правилось.

## Что проверено и что нет

Запущено: `eslint`, `lint:rules` (ast-grep), `lint:css`, `rules:test` (9 правил / 46 проверок), `tsc --noEmit` (app и lib), `npm test` (771 тест / 1728 проверок), `spec:validate` (5/5), `check:docs`. Всё зелёное, кроме `check:pack`.

Не запускалось: Storybook, `test:bombadil`, `test:visual`, `build-storybook`, браузерные сценарии. Находки про поведение в браузере (фокус, `fieldset disabled`, обрезание `overflow`, гидрация) подтверждены кодом и спецификацией, но не живым прогоном — это отмечено в тексте.

Важно про рабочее дерево: в нём идёт миграция CSS-модулей на Tailwind. Часть проблем ниже (`THIRD-PARTY-NOTICES.md`, `docs/`) — состояние этой незакоммиченной миграции, а не история коммитов.

---

## Блокеры текущего рабочего дерева

1. **`npm run check` и релиз падают.** `scripts/check-pack.mjs` требует `THIRD-PARTY-NOTICES.md`, а файл удалён (`git status: D`), `LICENSES/AntDesign-MIT.txt` удалён, `LICENSES/Heroicons-MIT.txt` не отслеживается. Проверено: `node scripts/check-pack.mjs` → exit 1.
2. **`docs/` выпадают из git.** `.gitignore:14` игнорирует `docs/`, а в индексе удалены все 7 файлов `docs/agent/*`, `docs/features.md`, `docs/runtime.md`. Следующий коммит удалит документацию и сломает ссылки из `AGENTS.md`. `SHADCN_GAP.md` и `TAILWIND.md` никогда не отслеживались.
3. **`.twtest/` не в `.gitignore`** (`out.css`, `probe.tsx`) — осколок миграции.

---

## Must fix

### 1. `ThemeProvider` читает `localStorage` во время рендера — hydration mismatch и неверный первый кадр

`src/components/ui/theme-provider.tsx:53-55`  
На сервере `readStoredTheme` возвращает `undefined`, клиент при гидрации читает сохранённую тему (`dusk`). `ThemePicker` сравнивает `item.value === theme` и получает другой `aria-pressed`, чем в SSR-разметке. `suppressHydrationWarning` на `<html>` этого не гасит. Без `themeInitScript` `data-theme` ставится только в `useEffect`, то есть первый кадр рисуется не в той теме.  
**Фикс:** инициализировать состояние `defaultTheme ?? 'light'` (или значением из `document.documentElement.dataset.theme`), а `localStorage` досинхронизировать в эффекте после mount.

### 2. `themeInitScript` уязвим к breakout из inline `<script>`

`src/styles/theme-script.ts:18-23`  
`JSON.stringify` не экранирует `<`, `/`, U+2028/2029. `storageKey = '</script><script>alert(1)</script>'` закрывает тег `<script>` при SSR. `defaultTheme` не валидируется по списку тем и может записать в `data-theme` произвольную строку.  
**Фикс:** экранировать `\u003c`, `\u2028`, `\u2029` в результате `JSON.stringify`; `fallback` проверять через `names.indexOf(...)`, иначе `'light'`.

### 3. Кнопка Stop внутри `<fieldset disabled>` не кликается в браузере

`src/components/ai/prompt-input.tsx:129-131, 206-214`  
Тест `prompt-input.test.tsx:98-109` проверяет `.disabled === false`, но по HTML-спецификации все потомки disabled-fieldset неактивны, кроме первого `<legend>`. При `disabled && status="streaming"` остановить генерацию в реальном браузере нельзя. jsdom этого не ловит.  
**Фикс:** вынести Stop из `<fieldset disabled>` либо не использовать `fieldset disabled`, а выставлять `disabled` на `textarea` и `FileField`.

### 4. `MessageScroller` навсегда теряет автопрокрутку после wheel/touchmove внизу

`src/components/ai/message-scroller.tsx:254-276`  
`release` вешается на любой `wheel`/`touchmove` и безусловно ставит `followRef.current = false`. Если пользователь крутит колесо, уже стоя внизу, `scroll`-событие не возникает, ветка `onScroll` (`atEnd => follow = true`) не выполняется. Новые чанки ответа перестают докручиваться.  
**Фикс:** в `release` пересчитывать `atEnd` и оставлять follow, если пользователь внизу; либо отпускать follow только при движении вверх (`deltaY < 0`).

### 5. Оверлеи не портируются и обрезаются `overflow`-контейнерами, включая `DialogContent`

`src/components/ui/select.tsx:226-230`, `src/components/ui/date-picker/popover.tsx:169-184`, `src/components/ui/hover-card.tsx:164-166`, `src/components/ui/tooltip.tsx:62-65`, `src/components/ui/dialog.tsx:203`  
`<Select>` или `<DatePicker>` внутри `<DialogContent>` с `overflow-auto` рендерит список в `position: absolute` внутри прокручиваемого контейнера: список обрезается или заставляет диалог скроллиться. То же для тултипов и hover-card в карточках с `overflow-hidden`.  
**Фикс:** порт в `getModalLayer() ?? document.body` (helper уже есть в `lib/modal-layer.ts`), `position: fixed` по `getBoundingClientRect` триггера + flip/shift; расширить ref в `useDismiss` на контент портала.

### 6. Два реестра слоёв конфликтуют: Escape в `Dialog` блокируется любым открытым dismiss-слоем

`src/lib/use-dismiss.ts:13-17, 29-34`, `src/components/ui/dialog.tsx:164-168`  
`hasOpenDismissLayer()` смотрит глобальный массив и не знает, к какому `dialog` слой относится. Открытый Popover/Select на странице оставляет слой в массиве; открытый поверх `Dialog` не закрывается по первому Escape — сначала закрывается нижний слой. Плюс `useDismiss` не проверяет `event.defaultPrevented` и `isComposing`, а вложенные слои, смонтированные одновременно, push-ятся в неверном порядке (дочерний эффект раньше родительского).  
**Фикс:** один стек слоёв (свести с `modal-layer.ts`), хранить в записи DOM-элемент и выбирать верхний по вложенности; в Escape-обработчике `if (event.defaultPrevented || event.isComposing) return;`.

### 7. `Image` навсегда остаётся в `loading` после SSR-гидрации кэшированной картинки

`src/components/ui/image.tsx:69-77, 122-138`  
Браузер загрузил картинку до гидрации, `onLoad` уже прошёл: `status` остаётся `loading`, `placeholder` перекрывает картинку навсегда.  
**Фикс:** в `useEffect`/ref-callback проверять `img.complete && img.naturalWidth > 0` и выставлять `loaded`/`error`.

### 8. Пакет не проходит `check:pack` (см. блокеры выше)

`package.json:26-31`, `scripts/check-pack.mjs:28,53`, `README.md:221`  
Пока `THIRD-PARTY-NOTICES.md` не восстановлен и не приведён к текущему набору шрифтов/Heroicons, `npm run check`, `prepublishOnly` и `release.yml` заблокированы. При обходе в пакет уйдут шрифты без notice.

---

## Should fix

### 9. `Select`: Tab закрывает список и теряет фокус

`src/components/ui/select.tsx:127-160`  
Фокус на `<ul role="listbox">`, Tab делает `setOpen(false)` без `preventDefault` и без возврата фокуса. `<ul>` размонтируется, фокус уходит на `body`. Тест проверяет только «не триггер».  
**Фикс:** на Tab сначала `triggerRef.current?.focus()`, затем закрыть.

### 10. `Calendar`: roving-день может быть `aria-disabled`, сырые `min/max` идут в `firstEnabledDay`

`src/components/ui/date-picker/calendar.tsx:47-54, 102-108`  
`focusedDay` в том же месяце не проверяется на `isDateDisabled`: кнопка недоступного дня получает `tabIndex=0`. Строка 104 передаёт `min/max` вместо `safeMin/safeMax`.  
**Фикс:** `rovingDay` выбирать только из доступных дней, передавать нормализованные границы.

### 11. `Accordion multiple` теряет открытые id в `onOpenChange` и не поддерживает controlled-массив

`src/components/ui/accordion.tsx:32-49`  
Открыли `a`, затем `b`: внутри `["a","b"]`, наружу приходит только `"a"` (`next[0]`). Проп только `openId: string | null`.  
**Фикс:** отдельный контракт `openIds`/`onOpenChange(ids: string[])` для `multiple`.

### 12. `Tabs` при асинхронном приходе `items` оставляет все вкладки неактивными

`src/components/ui/tabs.tsx:93-104, 132-178`  
`defaultValue` фиксируется на первом рендере (`items` пуст) → `active === undefined`, `currentIndex === -1`, все панели `hidden`.  
**Фикс:** эффект: если `active === undefined && items.length > 0`, выбрать `items[0].id`.

### 13. `HoverCard`: Escape крадёт фокус из чужого поля

`src/components/ui/hover-card.tsx:73-94`  
Карточка открыта наведением, `document`-listener на Escape безусловно фокусирует триггер. Фокус уходит из поля ввода посреди набора.  
**Фикс:** фокусировать триггер, только если `activeElement` внутри карточки; иначе просто закрыть.

### 14. `Sidebar`: `openMobile` не сбрасывается при ресайзе, drawer открывается сам, первый кадр на мобильном — desktop

`src/components/ui/sidebar.tsx:69-87, 196-204`  
`isMobile` стартует с `false`, drawer остаётся `openMobile=true` после возврата на мобильный брейкпоинт.  
**Фикс:** сбрасывать `openMobile` при `!isMobile`; вычислять начальное `isMobile` через `matchMedia`/`useSyncExternalStore` с SSR-фолбэком.

### 15. `FileUpload`: drop в `disabled` не вызывает `preventDefault`

`src/components/ui/file-upload.tsx:159-173`  
Неотменённый drop файла на странице уводит браузер из приложения и теряет несохранённое состояние. Отдельно: `matchesAccept`/`partitionFiles` — UX-фильтр по клиентским `File.type/name/size`, не trust boundary; это нужно явно написать в README.  
**Фикс:** `event.preventDefault()` до `if (disabled) return`.

### 16. `ResizablePanelGroup`: добавление панели пересчитывает все существующие

`src/components/ui/resizable.tsx:106-165`  
Новая панель нормализует сумму, существующие «прыгают» (50/50 + 30 → 38.5/38.5/23.1). Индексные ключи при вставке в начало переназначают размеры. `pairRange` при противоречивых min/max расширяет диапазон в отрицательные значения.  
**Фикс:** сохранять проценты существующих id без нормализации, новому id отдавать остаток; clamp в `0..100`.

### 17. Потребительские обработчики событий молча теряются

`src/components/ui/select.tsx:174-199`, `hover-card.tsx:106-118`, `carousel.tsx:371-399`, `questionnaire.tsx:492,506`, `sidebar.tsx:315-324`  
`...rest` раскрывается после/до собственных `onClick`/`onKeyDown` и перезаписывает их. Например, `<Select onKeyDown={...}>` не получает событие; `<CarouselPrevious onClick={...}>` никогда не вызывает пользовательский `onClick`.  
**Фикс:** явно композировать `rest.onX?.(event)` с проверкой `defaultPrevented`, конфликтующие пропы убрать из `...rest`.

### 18. `useThemeTokens`: побочные эффекты в updater и MutationObserver на все `style`

`src/lib/use-theme-tokens.ts:79-96, 111-127, 147-153`  
`read()` создаёт/удаляет probe-элемент и вызывает `getComputedStyle`/canvas внутри `setTokens(prev => ...)` — нечистый updater, повторно вызывается в StrictMode/concurrent, без `try/finally` probe может остаться в DOM. Observer слушает `style` во всём поддереве и на любую inline-мутацию (drag, progress, карусель) пересчитывает токены у всех подписчиков.  
**Фикс:** читать до `setTokens`, `probe` убирать в `finally`; фильтровать mutations по `--tb-*`/`data-theme`, батчить через rAF.

### 19. `useNestedRadius`: layout-эффект без зависимостей на каждом рендере

`src/lib/radius.ts:42-63`  
Каждый рендер `Button/Input/Textarea/Select/Card` делает `getComputedStyle` дважды и пишет `--tb-radius`. При этом изменение padding родителя без рендера ребёнка не подхватывается.  
**Фикс:** ранний выход, если целевое значение уже записано; следить за родителем через `ResizeObserver` или явный сигнал.

### 20. `useControllableState`: render-phase `setState` на каждом controlled-рендере

`src/lib/use-controllable-state.ts:20`  
`if (controlled && inner !== value) setInner(value)` срабатывает на каждом рендере для объектов/массивов/`NaN`, создаваемых в родителе (`openIds={[id]}`, `value={new Date()}`), и вызывает лишний рендер.  
**Фикс:** сравнение через `Object.is`; в controlled-режиме не зеркалировать значение в `useState`, достаточно `current = controlled ? value : inner`.

### 21. Типографика размазана по трём источникам, legacy `global.css` перебивает утилиты

`src/styles/global.css:1-51`, `src/styles/tailwind.css:118-129`, `src/styles/structure.css:44-53`  
`--tb-type-size-*` (12px xs), `--text-h1..h6` (36px h1) и legacy `.tb-h1` (44px) расходятся. `global.css` не обёрнут в `@layer`, поэтому `.tb-text-m` выигрывает у Tailwind `text-s` независимо от `cn()`.  
**Фикс:** h1–h6 в `--tb-*` в `structure.css`, `tailwind.css` ссылается на них; legacy `.tb-*` удалить (или обернуть в `@layer`, если это публичный контракт).

### 22. `date.ts` и пресеты `DatePicker`: русский язык зашит в обход `useLabels()`

`src/components/ui/date-picker/date-picker.tsx:24-46`, `src/lib/date.ts:6-46, 164-197`  
Кнопки «Сегодня», «Последние 7 дней», «Этот месяц», названия месяцев и дней недели не берутся из `LabelsProvider`. Английская локаль получает русские даты. Отдельно: ISO date-only `new Date('2024-01-01')` в западных TZ даёт `2023-12-31`.  
**Фикс:** ключи пресетов и форматтеров в `defaultLabels`, использовать `useLabels()`; для date-only добавить helper локального полудня.

### 23. Захардкоженные строки в AI/blocks/prebuilt в обход `labels`

`src/components/ai/reasoning.tsx:67`, `stack-trace.tsx:27`, `blocks/header.tsx:222,273`, `blocks/footer.tsx:36-37,146-151`, `cookie-notice.tsx:14-20`, `avatar.tsx:125,149`, `logo.tsx:8`  
«с», «Неизвестная ошибка», «Джус», «Личный кабинет», «Ответим в течение рабочего дня», `Rating ${rating}` не имеют ключей в `Labels`. Нарушено правило AGENTS про локализацию.  
**Фикс:** ключи в `defaultLabels` и `useLabels()`; бренд/контакты — пропсы.

### 24. `Table`: `filterable`/`selectable` молча не работают без controlled-колбэков

`src/components/ui/table.tsx:130-143, 388-410`  
`filterable: true` без `onFiltersChange` не рендерит строку фильтров, хотя внутренний uncontrolled-режим реализован. Аналогично `selectable` без `onSelectionChange` не рисует чекбоксы.  
**Фикс:** показывать UI при наличии `filterable`/`selectable`, колбэки сделать опциональными уведомлениями.

### 25. `IconButton` и `Switch` без disabled-стилей

`src/components/ui/icon-button.tsx:6-19`, `switch.tsx:49-56`  
В `Pagination` заблокированная стрелка показывает `cursor-pointer` и hover. `<Switch disabled>` выглядит активным.  
**Фикс:** `disabled:cursor-default disabled:opacity-45 disabled:pointer-events-none`; у Switch — `peer-disabled:opacity-40` как у Checkbox.

### 26. Графики: одинокая точка не рисуется, один столбец занимает ~68% ширины, кэш ширины растёт без предела

`src/components/ui/charts/chart-utils.ts:58-61, 148-181, 208-210`, `bar-chart.tsx:88-90`, `pie-chart.tsx:50-52`  
`LineChart`/`AreaChart` с одной точкой дают путь без площади/штриха; `BarChart` с одной строкой растягивает столбец на 68% графика; `labelWidthCache` (`Map`) не ограничен; `xAxisMinGap` зовёт `getComputedStyle` в рендере. `PieChart` не принимает цвета срезов.  
**Фикс:** рисовать маркер для одной точки, ограничить `band`, ограничить кэш (как `HEX_CACHE_LIMIT`), мемоизировать `xAxisMinGap`, прокинуть цвета в `PieChart`.

### 27. `CodeBlock`: последняя пустая строка теряет номер и вариант

`src/components/ui/code-block/code-block.tsx:236-246, 263-284`, `highlight.ts:246`  
`tokenizeCode` делает `lines.pop()` для trailing empty line, `highlighted.length` меньше входного массива, последний `CodeBlockLine` не рендерится.  
**Фикс:** для массива строк не отбрасывать финальную пустую строку.

### 28. `PhotoGallery`: сжатие `items` при открытом просмотре даёт пустой диалог и `NaN`

`src/components/ui/photo-gallery.tsx:33-90`  
`active` не клампится: при `items.length === 0` шаг даёт `NaN`. Ключ `item.id ?? item.src` ломается на дубликатах `src`.  
**Фикс:** закрывать/клампить индекс при изменении `items`, guard в `step`, ключ с индексом.

### 29. `MediaCard`: `interactive` по умолчанию, но карточка не кликабельна

`src/components/ui/media-card.tsx:7-63`  
`<MediaCard title="X" />` показывает `cursor-pointer` и hover-масштаб, но не имеет ни `href`, ни `onClick`, ни `role`.  
**Фикс:** `interactive` по умолчанию `false`, либо добавить `href`/`onClick`.

### 30. AI: производительность и состояние чата

- `message-scroller.tsx:49-51, 326-375` — `MutationObserver` на `subtree` при каждом чанке пересканирует всю ленту, `sameIds` через `includes` даёт O(n²), пересоздаются IntersectionObserver.
- `message-scroller.tsx:113-135, 296-320` — `getBoundingClientRect` по всем якорям на кадр скролла и на каждый resize во время потока.
- `markdown.tsx:89-115`, `chat.tsx:174-199, 256-275` — полный ре-парс растущего markdown на каждый чанк; инлайн `messageActions` ломает memo всех сообщений.
- `chat.tsx:103-111` — `suggestionLock` навсегда остаётся `true`, если `onSend` не переводит статус в `streaming`/`submitted`.
- `chat.tsx:102, 216` vs `prompt-input.tsx:92-93` — при `status="error"` поле отправки активно, а саджесты заблокированы.
- `chat.tsx:99-100, 198-249` — prepend истории меняет `messages[0].id`, срабатывает reset и скролл уезжает в конец, `preserveScrollOnPrepend` не работает.
- `prompt-input.tsx:169-174` — Enter при IME-композиции в Safari может отправить и очистить сообщение (`isComposing` уже `false`, `keyCode=229`).
- `inline-citation.tsx:53-81` — `...rest` попадает на `<span>`, а интерактивна вложенная кнопка без `aria-label`/`aria-expanded`.
- `chat-retry.ts:8-19` — `planRetry` не используется и не экспортируется, есть только свой тест.
- `prebuilt/service-card.tsx` + `prebuilt/index.ts:5` — третий публичный `*Card` вопреки правилу AGENTS («карточка одна — `Card`, композиции — `DetailCard` и `MediaPanel`»), тестов у `prebuilt` нет.
  **Фикс:** по каждому пункту минимальный из перечисленных (мемоизация/Set, троттлинг rAF, сброс lock, единый предикат `busy`, не выводить `resetKey` из `messages[0].id`, composition-ref, перенести `rest` на кнопку). `ServiceCard` либо удалить, либо поправить правило и добавить тесты.

### 31. Публичные компоненты и shadcn-паритет (подтверждённые пробелы)

- `Button` (`button.tsx:11-39, 96-147`): нет `data-slot`, нет `asChild/Slot`; вариант `neutral` побайтно совпадает с `outline`. С `href` и `disabled`/`loading` ссылка выглядит активной (`disabled:` не срабатывает на `<a>`, `aria-disabled` не стилизован), средний клик открывает ссылку при `loading`; button-only атрибуты из `rest` попадают на `<a>`.
- `DialogTrigger`/`PopoverTrigger`/`SidebarMenuButton`/`Tooltip` не поддерживают `asChild` — нельзя передать router `Link` или свой элемент (главное API-ограничение против shadcn).
- `FieldShell` (`field.tsx:8-22`) не публичный и не compound; нет `FieldGroup/FieldLabel/FieldDescription/FieldError`.
- `CarouselOptions.align` объявлен и не читается (`carousel.tsx:23-26`).
- Дубли: `CHOICE_SIZE` в `checkbox.tsx:17-21` и `radio.tsx:8-12`; `sources.tsx:64-110` и `inline-citation.tsx:115-161`; `TaskItemFile` продублирован в `task.tsx:109-118`.
- Мёртвое: `src/data/home.ts:53-141` (`products`, `services`, `researchPromos` нигде не импортируются); `header.tsx:29` объявляет свой `FOCUSABLE` вместо `lib/focus.ts` (фокус-трап пропускает `input/select/textarea/[tabindex]`).
- RTL: нет `DirectionProvider`, ~42 физических `left/right/ml/mr` в `src/components/ui` (диалог, popover, карусель, sidebar, date-picker, markdown).
- `useCopy` (`clipboard.ts:41`) и `useIsMobile` не экспортированы из `src/index.ts`.
- Отсутствуют `RadioGroup`, `Slider`, `Toggle/ToggleGroup`, `Command`, `Combobox`, `Sheet/Drawer`, `DropdownMenu`, `Kbd`, `Item`, `Empty`, `AspectRatio`, `ScrollArea`; нет `ChartConfig`/`--color-*` контракта. `registry.json`/`components.json` можно считать необязательными: npm-модель осознанная.

### 32. Гейты и harness: дыры, которые молча пропускают регрессии

- `scripts/check-docs.mjs:319-327` не проверяет lowercase-экспорты: `useTheme`, `themeInitScript`, `useSidebar`, `useLabels`, `defaultLabels`, `useChatLayout`, `normalizeHex`, `parseStackTrace`, `radiusStyle`, `...Variants` вне проверки. Удаление `export { useTheme }` оставит `check` зелёным.
- `scripts/run-tests.mjs:22-154` считает `expect(` текстом (JSX/regex не вырезаются), baseline хранит только общие суммы. Файл без проверок с `<div>expect(</div>` проходит; удалённый assert можно компенсировать `expect(true).toBe(true)` в другом файле.
- `.github/workflows/visual-baselines.yml:39-40` — `${{ inputs.only }}` прямо в `run:`, инъекция shell.
- `.github/workflows/docs.yml:16-19` — `pages: write` и `id-token: write` на всём workflow, включая `build` с `npm ci`.
- `.github/workflows/release.yml:3-41` — запуск на любой тег с любого коммита, гоняет только `npm run check`, без `check:docs`, Storybook, bombadil, visual.
- `tools/css-token-baseline.json` — 30 из 31 путей не существуют; stale-ключи не проверяются (воссоздание `Chat.module.css` унаследует разрешения).
- `eslint.config.js:88-103` — запрещены только `@antv/*`/`@joint/*`; `@xyflow/react`, `motion`, `graph/` vendor-импорты в `src/components` не ограничены и молча попадут в бандл.
- `docs/agent/HARNESS_AUDIT.md`/`FEATURE_MAP.md` заявляют 537 тестов/8 правил и несуществующие пути (`StateMessage/index.ts`, `Chat.tsx`, `src/patterns/trajectory/`); фактически 771 тест/9 правил.
- `AGENTS.md` описывает слой `src/pages` и `src/patterns/trajectory`, которых нет; в `boundaries/elements` есть `prebuilt`/`patterns`.
- `vite.lib.config.ts:9-25` — `libCss` заменяет точную строку `@import './fonts.css';`; при переформатировании шрифты тихо выпадут. `build:lib` запускает `vite build` (с `emptyOutDir`) раньше `tsc` — ошибка типов оставляет `dist` без валидных типов.
  **Фикс:** проверять все экспорты в `check-docs`; считать `expect` по AST и хранить baseline по файлам; передать `ONLY` через `env`; сузить permissions до job `deploy`; в релизе проверять предка `main` и переиспользовать общий workflow; перезаписать CSS-baseline и добавить stale-check; расширить `no-restricted-imports`; обновить/пометить датой agent-доки; в `build:lib` падать на отсутствующем маркере и запускать `tsc` до `vite build` (или собирать во временный каталог).

### 33. Тестовые пробелы на рискованной логике

- `code-block/highlight.ts:129-248` — ни одного теста на токенайзер и ANSI.
- `Image`, `ThemeProvider` — нет SSR/`hydrateRoot`-тестов.
- `theme-script.ts` — нет тестов на исключение `localStorage`, экранирование, невалидный `defaultTheme`.
- `use-dismiss`/`use-roving-focus` — нет на `defaultPrevented`, `isComposing`, одновременный mount вложенных слоёв, `getItem() === null`.
- `use-merged-ref.ts` — тестового файла нет.
- `useNestedRadius` — нет на выключение и изменение padding родителя.
- `resizable.test.tsx` — нет pointer-drag, cleanup window-listeners, Home/End.
- `switch.tsx`, `radio.tsx`, `alert-dialog.tsx` — тестов нет; `select.test.tsx` не ловит потерю фокуса по Tab; `calendar.test.tsx` не проверяет disabled roving-day; `sidebar.test.tsx` не проверяет mobile↔desktop; `prompt-input.test.tsx:98-109` даёт ложноположительный результат по fieldset; `message-scroller.test.tsx` не покрывает wheel/touchmove и `MutationObserver`; `chat.test.tsx` — `suggestionLock`, `status="error"`, prepend; `prebuilt/*` — тестов нет.
- `src/styles/contrast.test.ts:207-221` — проверяет разрешимость пресета, а не объявления в правиле `[data-theme='...']`; пустой пресет проходит за счёт дефолтов.

---

## Nice to have

34. `Pagination` (`pagination.tsx:56-62`): после восстановления диапазона повторный выход за пределы не вызывает `onPageChange` (дедупликация по clamped-значению в ref). Сравнивать последний сырой `page`.
35. `MediaCard`, `PhotoGallery`, `Chip` (`chip.tsx:41-79`): мёртвые комбинации `solid/dark/active`, `outline/dark`; `TextLink` (`text-link.tsx:32-36`) не имеет `data-slot` и не открывает внешние ссылки в новой вкладке, в отличие от `Text`/`Card`. Добавить `data-slot`, удалить дубли, `linkProps`.
36. `tokens.css:157-161` vs `structure.css:56`: мобильный `--tb-gutter: 16px` не применяется к вложенному `[data-theme]` (матчит только `:root`); в media-блоке добавить `[data-theme]`.
37. `motion.css:1-9`: reduced-motion не гасит `--tb-duration-blink`/`--tb-duration-shimmer`; курсор стриминга в `markdown.tsx:44` продолжает мигать. Обнулить и/или навесить `tb-motion-decorative`.
38. `formatBytes` не знает ГБ/ТБ и для больших значений выводит `10240 МБ` (`lib/format-bytes.ts`); `formatCompact` выше `1e15` даёт длинную строку с `M`. Зафиксировать потолок или добавить единицы.
39. `a2ui-demo.tsx`/`chat-demo.ts` — демо-код лежит в слое `ai`; перенести рядом со сторис (в публичный экспорт не попадает, это хорошо).
40. `Sidebar`/`Toast` и др. — захардкоженные `left/right` из п. 31; общий реестр слоёв из п. 6.

---

## Вердикт

Ядро по инженерным качеству заметно выше среднего для собственной headless-реализации: токены, `safeHref`, scroll-lock, modal-layer, baseline-ратчеты, 771 тест, строгие типы в lib-графе, осмысленные проверки CSS/правил. Но production-готовности мешают три класса проблем:

1. **SSR и инъекция в `themeInitScript`/`ThemeProvider`** (п. 1–2) — ломают Next.js-потребителей и открывают XSS в inline-скрипте.
2. **Интерактивные слои и формы** (п. 3–8, 9–17): `fieldset disabled` хоронит Stop в браузере, оверлеи обрезаются внутри `Dialog`, два реестра слоёв конфликтуют по Escape, `Select` теряет фокус по Tab.
3. **Гейты не видят часть регрессий** (п. 31–32): `check-pack` падает на текущем дереве, `check:docs` пропускает хуки, ratchet тестов обходится, `docs/` выпадают из git.

Относительно shadcn/ui разрыв не в качестве базовых компонентов, а в API композиции и охвате: `Slot`/`asChild`, порталы с collision-позиционированием, публичный compound `Field`, `RadioGroup`/`Slider`/`Toggle`/`Command`/`Combobox`, RTL-ось, `ChartConfig`. Достаточно взять `asChild`, порталы и `Field` первыми — остальное закрывается по мере надобности, registry/CLI при npm-модели не обязателен.

Приоритет исправлений: п. 1–8, затем 29–33 (тесты и гейты), потом паритет из п. 31. Перед любым релизом — восстановить `THIRD-PARTY-NOTICES.md` и вернуть `docs/` под git.

---

## Статус исправлений

Исправлено (без изменения визуала): п. 1–20, 22–24, 26–28, 30, 32 (кроме `build:lib` порядка шагов и `run-tests.mjs` AST-подсчёта), 33 (добавлены тесты на основные пробелы). Локализация дат и пресетов `DatePicker` вынесена в `defaultLabels`, `DatePicker`/`Calendar` используют `useLabels()`.

Новые правила и структура: слой `prebuilt` удалён, готовые компоненты перенесены в `src/components/blocks`, сторис разложены как в shadcn (`Primitives` / `Blocks` / `Chat` / `Utilities`); сырые `<button>` заменены на `Button`/`IconButton` (остались только корни примитивов и вендорные react-bits); `scripts/` и `.github/workflows/` закреплены за владельцем в `.github/CODEOWNERS` и разделе «Согласование» в `AGENTS.md`.

Не входило в задачу (меняет UI/API или относится к Nice to have): паритет из п. 31 (`asChild`/`Slot`, `Field` compound, `DirectionProvider`, новые компоненты), типографика п. 21, disabled-стили `IconButton`/`Switch` и `MediaCard interactive` (п. 25, 29), а также п. 34–40.

Проверки: `npm run check` проходит (832 теста, 1924 проверок), `node scripts/check-docs.mjs --storybook storybook-static` — 36 страниц на локаль, 278 StoryLinks. `docs-site` `astro check` не запускался: зависимости docs-site не установлены.
