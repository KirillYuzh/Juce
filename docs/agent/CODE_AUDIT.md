# CODE_AUDIT — баги, дублирование и production-readiness

Дата: 2026-12-01. Основа: чтение кода, `npm run check` (typecheck, eslint, ast-grep, CSS-гейт, `build:lib`, `check:pack`, 666 тестов / 1459 проверок, openspec) и отдельные проверки ключевых находок. Пометка «не проверено в браузере» означает, что баг подтверждён чтением кода, но не воспроизведён в живом раннере.

## Вердикт

**Гейты — готовы.** Все обязательные проверки зелёные, пакет собирается, публичный граф типов проходит `noUncheckedIndexedAccess`, 4 CSS-входа и `check:pack` в порядке.

**Публичный API — не production-ready** из-за группы логических и a11y-багов ниже: вложенный Escape теряет данные формы, дата-пикер теряет фокус, `Accordion multiple` не работает в контролируемом режиме, `ThemeProvider` даёт hydration mismatch. Это не «мелочи стиля», а поведение, которое ломает формы и SSR-потребителей.

## Баги (severity)

### Critical

1. `src/lib/use-dismiss.ts:32-34` — Esc-обработчик не смотрит `event.defaultPrevented` и не гасит событие. Если `Select`/`Popover`/`HoverCard` открыт внутри `<dialog>`, закрываются оба слоя: нативный `<dialog>` получает `cancel` и уничтожает введённые данные. Нужен общий стек слоёв: закрывать только верхний и звать `preventDefault()`. Не проверено в браузере.
2. `src/components/ui/date-picker/Calendar.tsx:35-43` — `assertModeMatchesValue` бросает `Error` в рендере. Неверный `value` из данных/JS даёт белый экран без error boundary. Заменить на безопасное поведение или dev-only проверку.

### High

3. `src/components/ui/date-picker/DatePicker.tsx:112-128` — выбор дня/пресета вызывает `setOpen(false)` напрямую, минуя `Popover.setOpen`, поэтому `restoreFocus` не выставляется (`Popover.tsx:64-72,92-99`) и фокус уходит на `body`. Дата-пикер недоступен с клавиатуры после выбора.
4. `src/components/ui/Carousel.tsx:249-268` — `onKeyDown` на viewport не проверяет `event.target === event.currentTarget`. Стрелки в `input`/`textarea` внутри слайда перехватываются и переключают слайд.
5. `src/components/ui/Navigation.tsx:149-167` — `Accordion` с `multiple` и контролируемым `openId`: `onChange` отдаёт только `next[0]`, второй пункт не открывается. Нужен `string[]`-API (`openIds`).
6. `src/components/ui/ThemeProvider/ThemeProvider.tsx:53-60` — начальная тема читается из `localStorage` в `useState`; сервер рендерит `defaultTheme`. Потребители (`ThemePicker.tsx:30-37`, `aria-pressed`) дают hydration mismatch. Читать тему после маунта (`useSyncExternalStore`) или полагаться только на `themeInitScript`.

### Medium

7. `src/components/ui/Pagination/Pagination.tsx:24-42` — проверено: `pageCount=4, page=1` даёт `1 2 … 4`, скрывая единственную страницу 3. Разрыв в одну страницу не должен становиться многоточием.
8. `src/components/ui/HoverCard.tsx:93-110,130-153` — контент `role="dialog"`, но у триггера нет `aria-expanded`/`aria-controls`, диалог без имени и управления фокусом. Для hover-карточки нужен `tooltip` + `aria-describedby` либо полноценный dialog.
9. `src/components/ui/Sidebar.tsx:205-210` — доступное имя панели — русский литерал «Боковая панель» вместо `useLabels()`.
10. `src/components/ui/date-picker/DatePicker.tsx:26-48` + `src/lib/date.ts:6-46` — «Сегодня», «Последние 7 дней», месяцы и дни недели зашиты по-русски мимо `LabelsProvider`.
11. `src/components/ai/PromptInput.tsx:88-102` — `submitLock` снимается только при изменении `text/status`; контролируемый родитель, не чистящий `value`, блокирует повторную отправку.
12. `src/components/ui/PhotoGallery/PhotoGallery.tsx:28-33` — при уменьшении `items` открытый диалог остаётся с `active` вне диапазона; при пустом списке `step()` даёт `NaN`.
13. `src/components/ui/Fields.tsx:552-570,93-97` — у `ChipSelect` `label htmlFor` указывает на несуществующий id; `describedBy` теряет `hint`, если есть `error`.
14. `src/components/ui/Sidebar.tsx:424-448,532-560` — `rest` типизирован как button-props и кастуется в anchor-props: `type`, `form`, `disabled` попадают в `<a>`.
15. `src/components/ui/date-picker/Calendar.tsx:243-310`, `src/components/ui/Table/Table.tsx:269,380` — `role="grid"` с фокусом на вложенной кнопке/`<tr>`; `aria-selected` на нефокусируемом `gridcell`. Отклонение от APG grid, нужна проверка скринридером.
16. `src/lib/radius.ts:42-64` — `useNestedRadius` без deps: `getComputedStyle` на каждый рендер каждого Button/Input/Card/Select. Исправлена формула, но производительность остаётся: эффект стоит повесить на `[ref, enabled]` + тему/размер.
17. `src/lib/use-theme-tokens.ts:113-127` — `MutationObserver` на `documentElement` с `attributeFilter: ['style']` инкрементит поколение на любой inline-style (включая `--tb-radius` от хука) и заставляет canvas-фоны перечитывать токены.
18. `src/components/ui/charts/ChartParts.tsx:418-422` — `getComputedStyle` в рендере для каждого ре-рендера графика.
19. `src/components/ui/date-picker/Popover.tsx:82-99` — закрытие по клику снаружи при `restoreFocus` уводит фокус с элемента, по которому кликнули.
20. `src/components/ai/Markdown.tsx:45-56` — `img` рендерится сырым `<img>` без размеров и `Image`-fallback → CLS.
21. `src/components/ai/Chat.tsx:95-96` — `scrollKey` из `messages[0].id`: диалоги с одинаковым первым id не сбрасывают скролл.
22. `src/components/ui/Shimmer/Shimmer.tsx:60-62` — `setSwap` в теле рендера: двойной рендер на каждом тике.

### Low

23. `src/components/blocks/Footer.tsx:23` — `new Date().getFullYear()` в рендере (SSR/год-граница).
24. `src/components/ui/Table/Table.tsx:82` — `localeCompare(..., 'ru')` всегда русская сортировка.
25. `src/components/ui/charts/chartUtils.ts:148` — `labelWidthCache` без лимита.
26. `src/components/ui/Toast/ToastProvider.tsx:76-84` — `duration` не в deps, `remaining` не сбрасывается: `duration: 0` закрывает мгновенно.

## Дублирование

- «Закрыть по клику снаружи»: `lib/use-dismiss.ts` vs `HoverCard.tsx:51-59` vs `blocks/Header.tsx:51-59`. Оставить один хук.
- Controlled/uncontrolled: `lib/use-controllable-state.ts` vs `date-picker/Popover.tsx:47-72` vs `ai/PromptInput.tsx:63-67`. Одна реализация; расхождение уже дало баг 3.
- Ref-merge: `lib/use-merged-ref.ts` vs `ai/MessageScroller.tsx:487-494`.
- Две типографические шкалы: `.tb-h*`/`.tb-text-*` в `styles/global.css` и компонент `Typography`. Кит использует только `Typography`.
- Пустые состояния: `Chat.tsx:140-145` через `StateMessage` vs `Table.tsx:358-362` самодельным `<td>`.
- Парсер `accept`: `lib/file-accept.ts` vs `FileUpload.tsx:37-51`.

## Мёртвый код

- `src/lib/radius.ts` — `INSET_RADIUS` не использовался ни в CSS, ни в компонентах. Удалён в этой сессии.
- `src/lib/use-theme-tokens.ts:139-142` — `readThemeTokens` экспортируется, но не используется.
- `src/components/ui/Resizable.tsx:175-180,200,231-236` — `elements`/`register` только пишутся.
- `src/components/ai/a2ui-demo.tsx` — 228 строк демо-данных в production-папке; импортируется только сторис.
- `src/styles/global.css:1-34` — `.tb-h*`/`.tb-text-*` не потребляются китом.

## Нарушения собственных правил

- Русские литералы в доступных именах/статусах вместо `useLabels`: `Sidebar.tsx:208`, `Feedback.tsx:51-58`, `date-picker/DatePicker.tsx:28-42`, `blocks/Header.tsx:223`, `blocks/Footer.tsx:89-99`.
- `as` без причины: `Sidebar.tsx:432,440,538,546`, `Card/Card.tsx:51-53`.
- Соблюдено: `any` — 0, `TODO/workaround` — 0, `skip/only` — 0, `navigator.clipboard` только через `useCopy`.

## Nested radius — что было не так и что исправлено

Референс: «Your Radius Nesting Guide» (Hype4): `inner = outer − padding`; если разница не положительна — маленький радиус «на глаз» (1–4px).

Ошибки в прошлой реализации:

1. **Формула заменена эвристикой.** `nestedRadius` возвращал собственный радиус при `padding ≥ parent/2`, хотя формула даёт положительную разницу вплоть до `parent`. Пример: `outer=16, padding=10` давало 12 вместо 6. Исправлено на `inner = outer − padding`, при `≤ 0` — собственный радиус.
2. **Демо ничего не вкладывало.** В сторис `Prebuilt/Layout → Nested radius` внутренняя `Card` имела явный `radius="l"`, что отключает расчёт, а отступы были равны радиусу. Демо переписано в трёхуровневый пример, где реально видно `24 → 16 → 8`.
3. **Мёртвый CSS-дубль.** `INSET_RADIUS` повторял формулу и нигде не применялся. Удалён вместе с тестом.
4. **Наследование `--tb-radius`.** Хук пишет `--tb-radius` на элемент, а кастомные свойства наследуются: радиус вложенной `Card` протекает в `Button`/`Input` внутри неё и завышает их `ownRadius`. Это остаётся известным ограничением. Правильный фикс — `@property --tb-radius { inherits: false }` (или отдельный не наследуемый токен) плюс обход предков для `--tb-radius-parent`. Не сделано, чтобы не менять CSS-контракт всех компонентов в этой задаче.
5. **Производительность.** Эффект без deps читает `getComputedStyle` дважды на каждый рендер. Вынесено в список багов (16), не исправлено.

Контракт обновлён: `AGENTS.md` (раздел «Радиусы») и `openspec/specs/theming/spec.md`.

## Страницы: критика и переписывание

Было (`src/pages`, `Templates/Pages`, 1760 строк):

- 4 сторис, две из них (`Workspace`, `Platform`) — гигантские компоненты на 877 и 258 строк с фейковыми данными.
- `Platform` дублировал React Flow из `patterns/using-other-libs`, `Workspace` и `Platform` дублировали шапку, `PageHeader` и сетку KPI.
- Русские литералы в `aria-label`/`label`, инлайн-геометрия, данные внутри сторис.
- Сценарии не соответствовали реальным продуктам.

Стало (`src/components/prebuilt/pages`, сторис `Primitives/Page` → `/docs/primitives-page--docs`):

- **GitHub-репозиторий**: шапка, табы `Код/Задачи/Пул-реквесты/Действия` (с `defaultValue`, иначе все панели скрыты), таблица файлов, README, сайдбар About/Releases/Languages/Contributors.
- **Банк**: счета-чипы, inverse-карточка баланса, операции, переводы, кэшбэк, выписка.
- **Профиль фотографа**: обложка и аватар через `PageHeader` (`media` + `leading`), статистика, табы Работы/О себе/Отзывы, `PhotoGallery` на две колонки, реальные фото из `public/images/wang`.
- **Студия разработчика**: заголовок, установка, показатели, быстрый старт на трёх языках (первый таб выбран), возможности, документация, лимиты beta.
- Отдельных компонентов-страниц нет: раскладка живёт в `render` каждой сторис, поэтому вкладка Code показывает реальные `List`, `Table`, `Card`, `Button`, `Tabs`, `Input`.
- Данные вынесены в `*.data.ts`; `Badge` получил `width: fit-content`, чтобы плашка статуса не растягивалась в flex-колонке.
- Текст на inverse-карточке больше не использует `tone="inverse"` (жёсткий белый): он наследует `--tb-on-primary`, поэтому читается и в тёмной теме.
- `HomePage`, `AssistantPage`, `Pages.stories.tsx`, `Graph.module.css` и тест ассистента удалены; `src/App.tsx` — короткая заглушка со ссылкой на Storybook.
- Baseline тестов понижен осознанно: 668/1465 → 666/1459 (удалён `AssistantPage.test.tsx`).

## className и inline-кастомизация

Пройдены экспортируемые компоненты `ui`, `ai`, `prebuilt`. Добавлены/починены `className`, `style` и `...rest` у `Display`, `Feedback`, `HoverCard`, `Dialog`, `AlertDialog`, `Questionnaire`, `Sidebar`, `Card`-частей, `Navigation`, `List`, `DescriptionList`, `Timeline`, `Pagination`, `Section`, `StateMessage`, `ThemeScope`, `Image`, `ColorPicker`, `PhotoGallery`, `ThemePicker`, `Table`, `Resizable`, `FileUpload`, `Carousel`, `date-picker`, `charts`, `ai/*`, `prebuilt/*`. Провайдеры контекста (`ThemeProvider`, `ToastProvider`, `MessageScrollerProvider`) DOM-корня не имеют — это ожидаемо.

## Production-readiness

| Область              | Статус                                                                            |
| -------------------- | --------------------------------------------------------------------------------- |
| Гейты и CI           | готово                                                                            |
| Сборка пакета и типы | готово (dist 1.43 МБ при лимите 1.45 МБ)                                          |
| Тесты                | широкое покрытие, но нет регрессий на баги 1–7                                    |
| a11y                 | не готово: фокус дата-пикера, HoverCard, grid-роли, локализация имён              |
| SSR/hydration        | риск: `ThemeProvider` даёт mismatch                                               |
| i18n                 | частично: даты, пресеты, сайдбар, футер вне `LabelsProvider`                      |
| Производительность   | горячие точки: `useNestedRadius`, `getComputedStyle` в графиках, MutationObserver |
| Документация         | карта фич и FEATURE_MAP обновлены под новые страницы                              |

## Top-7 фиксов

1. Стек слоёв для Escape (`use-dismiss`) — потеря данных формы.
2. Убрать `throw` из рендера `Calendar`.
3. Восстановление фокуса в `DatePicker`.
4. Guard по `event.target` в клавиатуре `Carousel`.
5. `Accordion` API для `multiple`.
6. Hydration `ThemeProvider`.
7. `Pagination`: не скрывать единственную страницу + тест.
