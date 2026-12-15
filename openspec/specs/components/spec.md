# Components

## Purpose

Контракт библиотеки компонентов: сколько компонентов одного назначения допустимо, как собираются новые, как примеры попадают в Storybook и откуда берутся стили, темы, движение и доступность.

Библиотека растёт не числом компонентов, а числом надёжных примитивов: одна карточка вместо набора похожих, один способ собрать компонент, одна история на компонент. Повторяющийся вид живёт в базовом компоненте или токене, а не в копии Tailwind-классов. Опора — открытый код shadcn/ui (карточка как набор составных частей со слотом `data-slot`, вариативность через `variant`/`size`, примитивы доступности без обёрток) и react-bits (компонент как самостоятельный исходник, настройка пропсами и CSS-переменными, сторонний пример без адаптера). Оба проекта подтверждают три правила: вариативность — пропсами, композиция — слотами, примеры — прямым вызовом библиотеки.

Границы поведения задают существующие контракты: цвет и темы — `theming`, поля — `forms`, движение — `motion`. Этот документ не переписывает их, а фиксирует, что компонент им подчиняется.

## Requirements

### Requirement: Один компонент карточки

The system SHALL provide exactly one card component assembled from a small set of parts and props, SHALL cover promo, text-only and media-with-footer layouts, and SHALL NOT expose sibling card components such as `ProductCard`, `PromoCard`, `TextCard`, `StatPanel`, `WideBanner` or `DirectionCard`.

#### Scenario: Промо-карточка

- **WHEN** карточке нужны изображение, заголовок, текст и действие
- **THEN** всё это собирается из одного Card и его составных частей, а не из отдельного `PromoCard`

#### Scenario: Текстовая карточка

- **WHEN** карточке не нужно изображение
- **THEN** используется тот же Card без медиа-части, а отдельного `TextCard` нет

#### Scenario: Изображение сверху и footer

- **WHEN** карточке нужны изображение сверху и нижняя полоса
- **THEN** нижняя часть Card живёт на том же фоне, что и карточка, и содержит заголовок с подзаголовком

#### Scenario: Новая вариация

- **WHEN** продукту нужен вид карточки, которого нет среди трёх видов
- **THEN** вид выражается пропсом или составной частью Card, а новый компонент карточки не заводится

#### Scenario: Похожий компонент в публичном API

- **WHEN** в публичном API появляется `ProductCard`, `PromoCard`, `TextCard`, `StatPanel`, `WideBanner`, `DirectionCard` или другой компонент-карточка
- **THEN** это нарушение контракта: это вариация Card

### Requirement: Раскладка принадлежит сетке, а не карточке

The system SHALL keep columns, spans and order in the layout primitives, and SHALL NOT add grid props to the card.

#### Scenario: Карточка шире соседней

- **WHEN** одна карточка занимает две колонки в сетке
- **THEN** это задаёт сетка, а Card не получает пропс `span`/`columns`

#### Scenario: Список карточек

- **WHEN** секция показывает массив карточек из данных
- **THEN** секция раскладывает их сеткой и передаёт данные в Card, а не заводит компонент на каждый элемент

### Requirement: Раздел Prebuilt и три его смысла

The system SHALL expose all ready-made and example stories in a single `Prebuilt` Storybook section with exactly three groups: `Prebuilt` root for ready compositions from the public API (`Detail card`, `Media panel`, `Service card`), `Prebuilt/Layout` for screens assembled in place from primitives, and `Prebuilt/Using other libs` for direct third-party usage. A separate `Patterns` Storybook section SHALL NOT exist.

#### Scenario: Готовая композиция из API

- **WHEN** пользователю нужен `Detail card`, `Media panel` или `Service card`
- **THEN** он находит их в корне раздела `Prebuilt`, а не в `Primitives`

#### Scenario: Готовая компоновка

- **WHEN** пример собирает страницу, дашборд или чат-лейаут из наших компонентов
- **THEN** он лежит в `Prebuilt/Layout`

#### Scenario: Сторонняя библиотека напрямую

- **WHEN** пример показывает стороннюю библиотеку
- **THEN** он лежит в `Prebuilt/Using other libs`, импортирует её напрямую и передаёт наши значения, например `color="var(--tb-primary)"`

#### Scenario: Подгонка под кит

- **WHEN** стороннему компоненту нужны наши отступы, радиусы или соседство с нашими компонентами
- **THEN** пример задаёт их пропсами и значениями `--tb-*` на месте, без обёртки и без литералов

#### Scenario: Обёртка над сторонней библиотекой

- **WHEN** для чужой библиотеки появляется компонент-обёртка или адаптер
- **THEN** это нарушение контракта: пример настраивает библиотеку пропсами и ролями на месте

#### Scenario: Четвёртый смысл

- **WHEN** в `Prebuilt` появляется раздел, который не готовое API, не компоновка и не совместное использование
- **THEN** это нарушение контракта: у раздела три смысла, а отдельный показ одного компонента живёт в его истории

#### Scenario: Возврат отдельного раздела

- **WHEN** рядом с `Prebuilt` появляется отдельный раздел `Patterns`
- **THEN** это нарушение контракта: компоновка и сторонние библиотеки живут внутри `Prebuilt`

### Requirement: Единственный способ создать компонент

New components SHALL be assembled only from existing primitives and Tailwind classes mapped to `--tb-*` roles in `src/styles/tailwind.css`. CSS-модули не добавляются. The system SHALL NOT add a parallel implementation of an existing primitive, a second wrapper over a primitive or third-party library, or a second styling system.

#### Scenario: Похожий элемент

- **WHEN** нужен элемент, близкий к существующему компоненту
- **THEN** существующий компонент расширяют новым пропсом или составной частью, а не пишут рядом второй

#### Scenario: Второй Button

- **WHEN** появляется второй `Button`, вторая карточка или своя обёртка над чужой библиотекой
- **THEN** это нарушение контракта: один вид — один компонент

#### Scenario: Стили с нуля

- **WHEN** новому компоненту нужны цвет, радиус или движение
- **THEN** он берёт класс роли из `src/styles/tailwind.css` (`bg-surface`, `rounded-control`, `duration-fast`), а не литерал, палитровый класс или собственную шкалу

#### Scenario: Новый примитив

- **WHEN** нужного примитива действительно нет
- **THEN** он добавляется в `components/ui` как единственный экземпляр своего назначения, после чего остальные слои собираются из него

### Requirement: Одна история на компонент

The system SHALL show every component in Storybook exactly once, with one story per component, and SHALL remove variants and stories the product does not use.

#### Scenario: Открыть компонент

- **WHEN** пользователь открывает компонент в Storybook
- **THEN** он видит одну историю этого компонента, а не набор вариантов ради вариантов

#### Scenario: Вариант нужен продукту

- **WHEN** у компонента есть вариант, который используется в продукте
- **THEN** он показан аргументами или частями внутри той же истории

#### Scenario: Вариант не используется

- **WHEN** вариант, пропс или история не встречаются в продукте
- **THEN** они удаляются вместе с поддержкой, а не остаются на всякий случай

#### Scenario: Вторая история

- **WHEN** на один публичный компонент добавляют вторую историю
- **THEN** это нарушение контракта: отдельная история допустима только для другого публичного компонента или для примера в `Prebuilt`

### Requirement: Наследование вместо дублирования стилей

The system SHALL keep shared styles and behaviour in base components, SHALL let smaller components inherit them, and SHALL NOT duplicate the same surface, typography or radius rules in another component's Tailwind classes.

#### Scenario: Общий вид

- **WHEN** два компонента используют одинаковую поверхность, типографику или радиус
- **THEN** правило живёт в базовом компоненте или токене, а не копируется в соседний компонент

#### Scenario: Новый набор классов

- **WHEN** Tailwind-классы нового компонента повторяют поверхность, типографику или радиус существующего
- **THEN** это нарушение контракта: компонент наследует базу или берёт токен

#### Scenario: Мелкий компонент

- **WHEN** маленький компонент нужен для одной роли
- **THEN** он компонует базовый компонент и не заводит собственный слой стилей без нового поведения

#### Scenario: Общая роль

- **WHEN** одна и та же роль, например footer с фоном, нужна в двух местах
- **THEN** она объявлена один раз в базе и переиспользуется

### Requirement: Доступность и темы по существующим контрактам

Components SHALL follow the existing `theming`, `forms` and `motion` contracts: colours, radius and motion only through Tailwind classes mapped to `--tb-*` roles in `src/styles/tailwind.css`, theme only through `data-theme`, and accessible name plus keyboard behaviour non-optional.

#### Scenario: Смена темы

- **WHEN** у контейнера меняется `data-theme`
- **THEN** компонент перекрашивается через классы ролей из `src/styles/tailwind.css` без ветвления по имени темы

#### Scenario: Интерактивный компонент

- **WHEN** компонент интерактивен
- **THEN** у него есть семантическая роль, доступное имя и работа с клавиатуры и фокуса, а пример в Storybook это не отменяет

#### Scenario: Движение

- **WHEN** компонент анимируется
- **THEN** длительности и кривые берутся из классов `duration-*` и `ease-*` (роли `--tb-duration-*` и `--tb-ease-*` в `src/styles/tailwind.css`), а `prefers-reduced-motion` обрабатывается единственной защитой в `src/styles`

#### Scenario: Поле ввода

- **WHEN** компонент содержит поле ввода
- **THEN** подпись, `required` и доступное имя работают по контракту `forms`

#### Scenario: Поверхность поля

- **WHEN** отрисовано поле ввода, выбора или отметки
- **THEN** его фон — `bg-surface`, граница — `border-border` или `inset-ring-border-control`, hover — `bg-muted`, а фокус — `inset-ring-primary` или `focus-outline`, как у карточки

#### Scenario: Литеральный цвет

- **WHEN** в Tailwind-классе компонента появляется литеральный цвет или палитровый класс (`bg-[#fff]`, `text-red-500`, `var(--ink)`)
- **THEN** `npm run lint:rules` падает (правило `no-tailwind-literal`) по контракту `theming`

### Requirement: Один примитив изображения

The system SHALL provide exactly one image primitive `Image` with `fallback` and `placeholder` as `ReactNode`, and SHALL NOT add a sibling image component or a second media wrapper. In the error state `alt` SHALL remain in the accessibility tree regardless of the fallback kind.

#### Scenario: Пустой `src`

- **WHEN** в `Image` не передан `src`
- **THEN** показывается `fallback`, а состояние равно `error`

#### Scenario: Ошибка загрузки

- **WHEN** браузер не смог загрузить изображение
- **THEN** показывается `fallback`, а не сломанная картинка

#### Scenario: `fallback` с элементом

- **WHEN** после ошибки загрузки `fallback` содержит элемент (кнопку, ссылку, иконку) и задан `alt`
- **THEN** контейнер не получает `role="img"`, чтобы интерактив и вложенная семантика остались видны скринридеру по своей роли
- **AND** имя `alt` живёт на обёртке fallback: `role="img"` с `aria-label` для неинтерактивного содержимого и `role="group"` с `aria-label` для интерактивного
- **AND** `role="img"` с `alt` в качестве имени ставится на контейнер только когда `fallback` нет или он текст, а висячего визуально скрытого текста рядом нет

#### Scenario: Загрузка

- **WHEN** изображение ещё грузится и передан `placeholder`
- **THEN** поверх места показывается `placeholder` до `onLoad`

#### Scenario: Изображение в карточке

- **WHEN** `Image` стоит на месте медиа в `CardMedia`
- **THEN** `fallback` рисуется внутри области медиа, а API самой Card не меняется

### Requirement: Типографика для A2UI

The system SHALL express text through `Text`, `Heading`, `Quote`, `Callout`, `OrderedList`, `UnorderedList`, `ListItem` и `InlineCode`, and their sizes and tones SHALL come from the same tokens as Markdown.

#### Scenario: Тона Callout

- **WHEN** у `Callout` задан `tone`
- **THEN** допустимы только `info`, `note`, `important`, `warning`, `error` и `success`, `info` берёт те же роли, что `note`, а иконка и цвет — из роли тона

#### Scenario: Роль Callout

- **WHEN** у `Callout` не задан `role`
- **THEN** по умолчанию это `note`, при `tone="error"` — `alert`, а переданный `role` перекрывает оба

#### Scenario: Уровень заголовка

- **WHEN** у `Heading` задан `level`
- **THEN** разметка — соответствующий `h1`–`h6`, а размер приходит из шкалы `Typography`, а не из числа в месте использования

#### Scenario: Шкала заголовков

- **WHEN** сравниваются соседние уровни `Heading`
- **THEN** шкала строго убывает с шагом не меньше 2px, `h1` не меньше 32px, `h6` не меньше 16px; начертание уточняет иерархию, а компонентный класс вроде `CardTitle` перекрывает уровень без гонки порядка классов

#### Scenario: Списки и код

- **WHEN** A2UI нужен список или код в строке
- **THEN** используются `OrderedList`/`UnorderedList` с `ListItem` и `InlineCode`, а не собственная разметка

#### Scenario: Ссылка в тексте

- **WHEN** у `Text` задан `href`
- **THEN** рендерится настоящий `a` через общий `LinkRenderer` с обработкой безопасного `href`, а не `span` с обработчиком клика

#### Scenario: Подчёркивание ссылки

- **WHEN** у `Text` с `href` задан `variant="hover"`
- **THEN** по умолчанию ссылка без подчёркивания, а линия появляется только при наведении

#### Scenario: Действие в Callout

- **WHEN** у `Callout` задан `action`
- **THEN** это `{ label, onClick }`, компонент сам рендерит `Button` с `variant="outline"` и `size="s"` справа снизу в одной строке с текстом, как в тосте

#### Scenario: Второй текстовый примитив

- **WHEN** появляется ещё один компонент абзаца, заголовка или списка вместо расширения существующего
- **THEN** это нарушение контракта: один вид — один компонент

### Requirement: Раскладка живёт в Stack и Grid

The system SHALL own layout only in `Stack` and `Grid`, SHALL accept `gap` only as `--tb-space-*` tokens, and SHALL NOT add a `CardGrid` or grid props to `Card`.

#### Scenario: Отступ

- **WHEN** `Stack` или `Grid` получает `gap`
- **THEN** значение — токен `--tb-space-*`, а не число и не литерал

#### Scenario: Сетка карточек

- **WHEN** секции нужна сетка карточек
- **THEN** используется `Grid`, а отдельный `CardGrid` не заводится

#### Scenario: Колонки карточки

- **WHEN** карточке нужен другой размер в сетке
- **THEN** это задаёт `Grid`, а `Card` не получает пропс `columns`/`span`

### Requirement: Разделы страницы

The system SHALL switch page sections through `Tabs`, with `segmented` for local switches and `underline` for page-level navigation, and SHALL NOT add a second tab bar.

#### Scenario: Подчёркнутые табы

- **WHEN** разделы идут под заголовком страницы
- **THEN** используется `Tabs variant="underline"` с линией по всей ширине и активным подчёркиванием, а не своя навигация

#### Scenario: Счётчики в табах

- **WHEN** у раздела есть число
- **THEN** `label` получает узел с `Badge`, а новый пропс для счётчика не заводится

### Requirement: Одна таблица

The system SHALL provide exactly one `Table` with typed columns, SHALL forbid sorting and filtering of `kind: 'node'` columns at the type level, and SHALL keep sort, filters and selection controlled by props.

#### Scenario: Колонка значения

- **WHEN** колонка объявлена как `kind: 'value'`
- **THEN** она может быть `sortable` и `filterable`, а значение берётся из `value(row, index)`

#### Scenario: Колонка узла

- **WHEN** колонка объявлена как `kind: 'node'`
- **THEN** typecheck не даёт передать `sortable`, `filterable` или `value`: по узлу сортировать и фильтровать нельзя

#### Scenario: Управляемое состояние

- **WHEN** заданы `sort`, `filters` или `selectedKeys`
- **THEN** таблица показывает переданное состояние и сообщает изменения через `onSortChange`, `onFiltersChange` и `onSelectionChange`, а сама его не хранит

#### Scenario: Семантика

- **WHEN** таблица отрисована
- **THEN** это семантический `table` с `caption`, заголовочными ячейками и доступным именем, а не набор `div`

### Requirement: Markdown или A2UI, но не оба

The system SHALL render a chat message either from Markdown `content` or from the `extra` A2UI node, and SHALL NOT keep the `status` prop.

#### Scenario: Текстовый ответ

- **WHEN** у сообщения есть `content`
- **THEN** он рендерится через `Markdown`, включая стриминг

#### Scenario: A2UI-ответ

- **WHEN** у сообщения передан `extra`
- **THEN** рендерится `extra`, Markdown заменяет один из двух источников, а не смешивает оба

#### Scenario: Пустой чат

- **WHEN** сообщений нет
- **THEN** показывается `emptyState`, если он передан, иначе встроенная заглушка с `emptyTitle` и `emptyText`

#### Scenario: Свои действия

- **WHEN** передан `messageActions`
- **THEN** он заменяет встроенный набор действий над ответом, а не дополняет его

#### Scenario: Смешанные подсказки

- **WHEN** в `suggestions` передан массив строк и узлов
- **THEN** оба вида рендерятся одинаково и не требуют отдельного пропса

#### Scenario: Пропс `status`

- **WHEN** в `Chat` или `ChatMessage` появляется `status`
- **THEN** это нарушение контракта: стриминг выражается `streaming`, а статус ввода живёт в `PromptInput`

### Requirement: Прокрутка ленты сообщений

The system SHALL preserve the visible message when older messages are prepended to `MessageScroller` at any scroll position, SHALL honour `preserveScrollOnPrepend` changes after mount, and SHALL keep auto-scroll to new messages independent of that preservation.

#### Scenario: Подгрузка старых сообщений

- **WHEN** сверху добавляются старые сообщения, а вьюпорт прокручен хоть на пиксель — не только к кромке
- **THEN** видимое сообщение остаётся на месте: `scrollTop` увеличивается на прирост высоты содержимого

#### Scenario: `preserveScrollOnPrepend` после монтирования

- **WHEN** `preserveScrollOnPrepend` на `Viewport` изменён после монтирования
- **THEN** новое значение применяется до следующего колбэка наблюдателя размера в том же коммите, поэтому ближайшая подгрузка сверху уже учитывает его без перемонтирования

#### Scenario: Новые сообщения и авто-скролл

- **WHEN** `autoScroll` включён, лента в конце и снизу появляется новое сообщение
- **THEN** она прокручивается вниз, и сохранение позиции при подгрузке сверху этому не мешает

### Requirement: Один контракт ссылок

The system SHALL render every Markdown, Sources and InlineCitation link through one `LinkRenderer` contract, and `onLinkClick` SHALL receive every link.

#### Scenario: Своя ссылка

- **WHEN** в `Markdown`, `Sources` или `InlineCitation` передан `linkComponent`
- **THEN** любая ссылка рендерится этим компонентом с `href` и `onClick`

#### Scenario: Перехват клика

- **WHEN** передан `onLinkClick`
- **THEN** он вызывается для всех ссылок и получает `href` и событие

#### Scenario: Внутренняя и внешняя цель

- **WHEN** у ссылки есть абсолютный `http(s)` адрес или явный флаг `external`
- **THEN** правило цели одинаково для всех ссылок: относительные не открывают новую вкладку, абсолютные открываются в новой с доступным пояснением
- **AND** признак внешности не зависит от `window.location.origin`, поэтому сервер и клиент дают одинаковый `target` без расхождения гидратации
- **AND** `linkTarget` у `Markdown` — явный оверрайд, а `Sources` и `InlineCitation` выводят признак из самого адреса, а не из отсутствия `onOpen`

#### Scenario: Поля источника

- **WHEN** источник описывается в `Sources` или `InlineCitation`
- **THEN** он использует общие поля `url`, `title`, `description`, `icon`, `href` и `onOpen`

#### Scenario: Описание источника

- **WHEN** у источника в `Sources` есть `description` с интерактивом (кнопкой или ссылкой)
- **THEN** описание рендерится вне кликабельной обёртки заголовка: интерактив не вкладывается в `<button>`/`<a>`, а заголовок остаётся ссылкой или кнопкой по своей роли

#### Scenario: Ссылка без href

- **WHEN** Markdown-ссылка не получает `href`: адреса нет или он отброшен `safeHref` (например, `javascript:`)
- **THEN** она рендерится текстом (`span`), а не интерактивным элементом, и `onLinkClick` для неё не вызывается
- **AND** обработчик есть только у настоящей ссылки и получает её реальный `href`

#### Scenario: Второй рендер ссылки

- **WHEN** в компоненте появляется собственная ветка разбора `href`
- **THEN** это нарушение контракта: разбор живёт в `lib/link` (`linkProps`, `isExternalHref`) и общем `LinkRenderer`

#### Scenario: Отклонённый href у кнопки и текстовой ссылки

- **WHEN** `Button` или `TextLink` получает `href`, который отбросил `safeHref`
- **THEN** `Button` рендерится нативной `<button type="button" disabled>`, а `TextLink` — `<span>`; в разметке нет `<a>` без `href`, `aria-disabled`-ссылки или `tabIndex={-1}`

### Requirement: Страница, секция и состояния

The system SHALL compose screens from `Page`, `Section`, `DescriptionList`, `List`, `StateMessage` и `Pagination`, and SHALL NOT introduce sibling page, section or list components.

#### Scenario: Заголовок страницы

- **WHEN** странице нужны заголовок, описание, хлебные крошки и действия
- **THEN** они передаются в `PageHeader` как слоты без отдельной вёрстки на месте

#### Scenario: Ведущий элемент на обложке

- **WHEN** у шапки есть и `media`, и `leading`
- **THEN** аватар перекрывает нижнюю кромку баннера на половину своей высоты, а вокруг него кольцо цвета фона

#### Scenario: Фасеты

- **WHEN** нужно показать пары «термин — значение»
- **THEN** используется `DescriptionList` на 1–4 колонки, а `dl` вручную не собирается

#### Scenario: Строки списка

- **WHEN** список строк нужен с ведущим элементом, метаданными или действием
- **THEN** строки строятся на `List`/`ListRow`, а интерактивная строка — ссылка или кнопка

#### Scenario: Выравнивание строки

- **WHEN** у строки есть ведущий элемент и многострочный текст
- **THEN** ведущий элемент прижат к первой строке текста, а не центрируется по всей высоте

#### Scenario: Хлебные крошки в истории

- **WHEN** у `Breadcrumbs` нет собственной истории
- **THEN** это нарушение паритета: у компонента есть ровно одна история, а не только упоминание в шапке `Page`

#### Scenario: Крупный заголовок

- **WHEN** странице нужен заголовок на дисплейном размере, ведущий элемент или медиа
- **THEN** `PageHeader` получает `leading`, `media` и размер заголовка пропсами, а вёрстка остаётся внутри компонента

#### Scenario: Обложка страницы

- **WHEN** в `PageHeader` передан `media`
- **THEN** медиа показывается баннером с фиксированным соотношением сторон и обрезкой по центру, а не картинкой на всю высоту

#### Scenario: Пустое и ошибочное состояние

- **WHEN** данных нет или произошла ошибка
- **THEN** используется `StateMessage` с `tone` `neutral` или `error` и правильной ролью

#### Scenario: Страницы

- **WHEN** список разбит на страницы
- **THEN** навигация — `Pagination` с `page`, `pageCount` и `onPageChange`, а свои кнопки страниц не заводятся

#### Scenario: Готовые раскладки

- **WHEN** нужна страница сущности, профиль, список или прогон тестов
- **THEN** они собираются из `PageHeader`, `Tabs`, `Table`, `List` и `Badge`, а свои компоненты раскладки не появляются

#### Scenario: Страница сущности

- **WHEN** у сущности есть фото
- **THEN** в правой колонке на месте раздела закреплённых показывается фото, а без фото — сетка закреплённых, и обе раскладки собраны только из публичного API

### Requirement: Диалог на нативной основе

The system SHALL build `Dialog` on one native-dialog base with focus restore, Escape handling and labelled title and description, and `AlertDialog` SHALL compose that same base.

#### Scenario: Закрытие

- **WHEN** нажата Escape или кнопка закрытия, а диалог закрываемый
- **THEN** диалог закрывается и фокус возвращается на элемент, открывший его

#### Scenario: Диалог только с явными кнопками

- **WHEN** у `DialogContent` задано `closable={false}`
- **THEN** ни Escape, ни клик мимо панели диалог не закрывают, а закрывают только явные действия внутри, как в `AlertDialog`

#### Scenario: Подпись

- **WHEN** в диалоге есть `DialogTitle` и `DialogDescription`
- **THEN** они связаны с контейнером как доступное имя и описание

#### Scenario: Подтверждение

- **WHEN** нужно подтверждение опасного действия
- **THEN** `AlertDialog` строится из `Dialog` с ролью `alertdialog`, а второй диалог не пишется

#### Scenario: Кнопки в подвале

- **WHEN** в `DialogFooter` две и больше кнопок
- **THEN** они одного размера и прижаты к правому краю, а не разной высоты и не растянуты на всю ширину

#### Scenario: Галерея

- **WHEN** пользователь открывает фото в `PhotoGallery`
- **THEN** просмотр идёт в `Dialog` с листанием стрелками и доступными подписями

### Requirement: Обратная связь и загрузка

The system SHALL deliver transient messages through `ToastProvider`/`useToast` and file input through the single `FileField` primitive used by `FileUpload` and `PromptInput`, without new notification or upload components. File size SHALL be formatted by one `lib/format-bytes` function.

#### Scenario: Тост

- **WHEN** компонент вызывает `toast` из `useToast`
- **THEN** только `ToastProvider` рендерит портал с ролью `status`/`alert`, а тон берётся из `ToastTone`

#### Scenario: Тост вне провайдера

- **WHEN** `useToast` вызывается без `ToastProvider`
- **THEN** это ошибка, а не тихий `undefined`

#### Scenario: Файлы

- **WHEN** пользователь выбирает или бросает файлы
- **THEN** `FileUpload` отдаёт подходящие через `onFiles`, а файлы вне `accept` или `maxSize` отбрасывает и перечисляет их имена в сообщении об ошибке

#### Scenario: Формат при перетаскивании

- **WHEN** файл брошен в зону, а его MIME или расширение не подходит под `accept`
- **THEN** drop проверяется тем же `accept`, что и диалог выбора: файл не попадает в `onFiles`, а сообщение называет его имя
- **AND** подходящий по `accept` файл из drop отдаётся так же, как выбранный в диалоге
- **AND** `accept="*/*"` или пустой `accept` пропускает любой файл, `type/*` проверяется по префиксу, а расширения — по суффиксу имени

#### Scenario: Зона загрузки

- **WHEN** `FileUpload` отрисован
- **THEN** это прямоугольник с dashed-контуром, иконкой `upload` в кружке и подписью «Нажмите для загрузки или перетащите», а под ней — форматы из `accept` или пропса `formats`

#### Scenario: Действие в тосте

- **WHEN** в `toast` передан `action`
- **THEN** `Button` с `variant="outline"` на размере `s` стоит справа внизу в одной строке с описанием и прижат к его низу, а текст не заезжает под кнопку

#### Scenario: Доступное поле

- **WHEN** `FileUpload` или `PromptInput` отрисован
- **THEN** видимая зона — нативный `<label htmlFor>`, связанный с одним `<input type="file">` из общего `FileField`, и это единственный контрол загрузки
- **AND** input доступен AT и получает фокус с клавиатуры, оставаясь визуально скрытым, а зона не несёт собственной роли, `tabIndex` и ручной эмуляции клавиатуры: нажатие, фокус и выбор файла идут через input
- **AND** фокус-ринг рисуется на зоне через `:focus-visible` у соседнего input, а `disabled` приглушает зону через соседний селектор
- **AND** подпись, форматы и сообщение об ошибке связаны с input через `aria-labelledby`/`aria-describedby`, а `aria-invalid` отражает `error`

### Requirement: Время и тема на уровне приложения

The system SHALL express history through `Timeline` and document theme through `ThemeProvider`/`useTheme`, which set only `data-theme` on the document element.

#### Scenario: Лента событий

- **WHEN** нужно показать последовательность событий
- **THEN** используется `Timeline` с `TimelineItem`, а не отдельный список на каждый экран

#### Scenario: Смена темы

- **WHEN** вызывается `setTheme`
- **THEN** меняется только `data-theme` на `document.documentElement`, без класса `.dark` и второй оси

#### Scenario: Сохранение темы

- **WHEN** передан `storageKey`
- **THEN** выбранная тема сохраняется и восстанавливается; без `storageKey` ничего не пишется в хранилище

#### Scenario: Локальная область

- **WHEN** тема нужна только части страницы
- **THEN** используется `ThemeScope`, а `ThemeProvider` не подменяется вторым механизмом

### Requirement: Сменные значения в Shimmer

The system SHALL let `Shimmer` show changing text through `value`, `values` and `interval`, and SHALL cross-fade the swap instead of replacing the text abruptly.

#### Scenario: Управляемое значение

- **WHEN** задан `value`
- **THEN** показывается именно он, а `values` не крутятся

#### Scenario: Список значений

- **WHEN** задан `values` из двух и более строк
- **THEN** строки меняются каждые `interval` мс (по умолчанию 2600), а `interval <= 0` останавливает ротацию

#### Scenario: Смена значений

- **WHEN** текст меняется
- **THEN** старый слой уезжает вверх и гаснет, новый появляется снизу, а старая строка помечена `aria-hidden`

#### Scenario: Своё движение

- **WHEN** в системе включён `prefers-reduced-motion` или передан `active={false}`
- **THEN** текст меняется без анимации, но остаётся читаемым

### Requirement: Паритет API и Storybook

The system SHALL export every component and part that a story shows in the public API, and SHALL show every public component in exactly one story.

#### Scenario: Часть в Storybook без экспорта

- **WHEN** история использует публичную часть, которой нет в `src/index.ts`
- **THEN** это нарушение контракта: часть добавляется в публичный API

#### Scenario: Публичный компонент без истории

- **WHEN** публичный компонент добавлен в API
- **THEN** у него есть ровно одна история, и `docs/features.md` указывает её раздел и селектор

#### Scenario: Пример вместо API

- **WHEN** часть компонента существует только в истории и не экспортируется
- **THEN** это нарушение паритета: пример не заменяет публичный API

### Requirement: Выбор цвета

The system SHALL provide exactly one `ColorPicker` that renders a radiogroup of swatches and a HEX field, keeps `value`/`onChange`, normalizes HEX and supports arrow-key navigation, and SHALL NOT add a sibling colour picker.

#### Scenario: Свотч и HEX

- **WHEN** пользователь выбирает цвет свотчем или вводит HEX
- **THEN** `onChange` получает нормализованный `#rrggbb`, сокращённый `#rgb` разворачивается, а невалидное значение не отправляется

#### Scenario: Клавиатура

- **WHEN** фокус на свотче и нажата стрелка, Home или End
- **THEN** выбор переезжает по палитре, а `aria-checked` отмечает выбранный цвет в `radiogroup`

#### Scenario: Повторяющиеся цвета

- **WHEN** в `colors` есть цвета, совпадающие после нормализации HEX
- **THEN** палитра дедуплицируется: один свотч на цвет, без дублей `aria-label`

#### Scenario: Кастомный цвет и пресет

- **WHEN** выбран цвет вне палитры и фокус переходит стрелкой на пресет
- **THEN** выбранный цвет остаётся единственным tab-стопом, порядок свотчей не меняется, а фокус переезжает на пресет

#### Scenario: Невалидные пресеты и пустая палитра

- **WHEN** в `colors` есть значения, которые не приводятся к HEX, или палитра пуста
- **THEN** невалидные пресеты отбрасываются, при пустой палитре свотчи не рендерятся, а чёрный цвет не подставляется
- **AND** выбранное значение, которое не парсится, не заменяется другим цветом или литералом: ни один свотч не отмечен

### Requirement: Выбор темы по основному цвету

The system SHALL provide exactly one `ThemePicker` that reads themes from `useTheme`, shows each theme's primary color as a swatch resolved inside that theme's own `data-theme` scope, and switches the theme through `setTheme` without writing `data-theme`, `--tb-accent` or storage itself.

#### Scenario: Свотч берётся из темы

- **WHEN** `ThemePicker` отрисован
- **THEN** кружок каждой темы окрашен ролью `--tb-primary` в собственном `data-theme`-scope, и в TSX нет ни одного литерального цвета темы

#### Scenario: Два варианта

- **WHEN** `variant` равен `dots`
- **THEN** видны только кружки, а название темы доступно через `aria-label` и `title`; при `variant="named"` рядом с кружком стоит название темы

#### Scenario: Выбор темы

- **WHEN** пользователь нажимает на кружок
- **THEN** `setTheme` провайдера получает значение темы, `aria-pressed` отмечает выбранную, а акцент и хранилище компонент не трогает

### Requirement: Divider без собственных отступов

The system SHALL render `Divider` as a hairline with no vertical margin, so symmetric spacing above and below is owned by the container (`Stack` gap or block padding) and is never baked into the divider.

#### Scenario: Одинаковые отступы

- **WHEN** `Divider` стоит между блоками в контейнере с `gap`
- **THEN** отступ сверху и снизу одинаковый, и демонстрация не добавляет односторонний padding

### Requirement: Подменю в Header

The system SHALL drive the desktop navigation submenu from a real `button` trigger with explicit pointer-type and keyboard rules, and SHALL NOT open it from touch hover or from activating a plain link.

#### Scenario: Триггер пункта с детьми

- **WHEN** у пункта навигации есть `children`
- **THEN** триггер — `<button type="button">` с `aria-expanded` и `aria-controls` на панель, без `aria-haspopup`, потому что панель — список ссылок, а не меню; у пункта без детей остаётся `<a href>`

#### Scenario: Открытие подменю

- **WHEN** пользователь кликает или тапает по триггеру
- **THEN** подменю открывается; повторный клик закрывает только подменю, открытое кликом, а клик сразу после наведения мышью оставляет его открытым

#### Scenario: Наведение только мышью

- **WHEN** указатель с `pointerType: 'mouse'` входит в пункт
- **THEN** подменю открывается; при `pointerType: 'touch'` наведение его не открывает и открытие происходит только по тапу

#### Scenario: Клавиатура

- **WHEN** фокус на триггере и нажата `ArrowDown`
- **THEN** подменю открывается, а фокус переходит на первую ссылку панели

#### Scenario: Закрытие

- **WHEN** подменю открыто и пользователь нажимает `Escape`, кликает или фокусируется снаружи, либо уводит мышь из пункта, не держа в нём фокус
- **THEN** подменю закрывается, а после `Escape` фокус возвращается на триггер

#### Scenario: Ссылка на панель

- **WHEN** подменю закрыто
- **THEN** у триггера `aria-expanded="false"` и нет `aria-controls`, потому что панели в DOM нет; ссылка появляется одновременно с панелью

### Requirement: Вкладки не подменяют активное значение

The system SHALL keep `Tabs` active id as `string | undefined`, SHALL NOT auto-select the first item, and SHALL NOT replace a controlled `value` that is missing from `items`.

#### Scenario: Контролируемое значение вне items

- **WHEN** `value` передан, но такого `id` нет в `items`
- **THEN** ни у одной вкладки нет `aria-selected="true"`, ни одна панель не видима, активный индекс равен `-1`, а чужой `id` в состояние не записывается

#### Scenario: Клавиатура без выбора

- **WHEN** активного id нет и фокус на списке вкладок
- **THEN** `ArrowRight`/`ArrowDown` выбирают первую вкладку, `ArrowLeft`/`ArrowUp` — последнюю, `Home`/`End` — первую и последнюю

#### Scenario: Неуправляемые вкладки

- **WHEN** `Tabs` без `value` и `defaultValue`
- **THEN** первая вкладка не выбирается сама: стартовое состояние пустое, а tablist остаётся достижимым с клавиатуры

### Requirement: Таблица получает семантику grid только при действиях по строке

The system SHALL expose `role="grid"` on the table element only when `onRowClick` or selection is enabled, SHALL keep native table semantics otherwise, SHALL NOT make rows focusable in a read-only table, and SHALL NOT emulate a button on `<tr>`.

#### Scenario: Действие по строке

- **WHEN** передан `onRowClick` или включён выбор
- **THEN** таблица имеет `role="grid"` и `aria-multiselectable` при выборе, строки — `role="row"`, roving `tabIndex` (0 у активной, −1 у остальных) и `aria-selected` только при выборе

#### Scenario: Только чтение

- **WHEN** нет ни `onRowClick`, ни выбора
- **THEN** таблица остаётся нативной, у строк нет `tabIndex`, `aria-selected` и фокус-ринга

#### Scenario: Клавиатура

- **WHEN** фокус на строке grid
- **THEN** `ArrowDown`/`ArrowUp`/`Home`/`End` двигают фокус по строкам, `Enter` выполняет `onRowClick`, `Space` выбирает строку при включённом выборе и иначе выполняет действие, а клик по вложенному контролу строку не запускает

### Requirement: Checkbox поддерживает indeterminate

The system SHALL expose `indeterminate` on `Checkbox` through the native `input.indeterminate` property, SHALL NOT emit it as an HTML attribute, and SHALL show the mixed state visually.

#### Scenario: Частичный выбор

- **WHEN** выбрана часть видимых строк
- **THEN** «выбрать все» имеет `indeterminate`, а при полном выборе — `checked` без `indeterminate`

### Requirement: Всплывающие слои не притворяются модальными

The system SHALL keep `HoverCard`'s trigger as the consumer's real control, SHALL render `date-picker`'s `Popover` as a non-modal dialog, SHALL hide a closed desktop `Sidebar` with `inert` only, and SHALL render the open mobile drawer as a native modal `<dialog>` without a manual focus trap.

#### Scenario: Триггер HoverCard

- **WHEN** `HoverCardTrigger` получает кнопку или ссылку
- **THEN** обёртка не несёт `role`, `tabIndex` и клавиатурной эмуляции, фокус и активация идут через настоящий элемент, а `Escape` закрывает карточку и возвращает фокус на этот элемент, не открывая её повторно

#### Scenario: Popover

- **WHEN** открыт `Popover` из `date-picker`
- **THEN** он имеет `role="dialog"` без `aria-modal` и без Tab-ловушки, `Escape` и клик снаружи закрывают его, а фокус возвращается на триггер

#### Scenario: Закрытая Sidebar

- **WHEN** `Sidebar` закрыт на десктопе
- **THEN** он скрыт через `inert` без дублирующего `aria-hidden`, а закрытый мобильный drawer не рендерится вовсе

#### Scenario: Мобильный drawer

- **WHEN** мобильный drawer открыт
- **THEN** это нативный `<dialog open>`, открытый `showModal()`, с `aria-labelledby`; Escape закрывает через `cancel`, клик по `::backdrop` закрывает, а фокус-ловушку и inert фона даёт сам `<dialog>`, не компонент

### Requirement: Тост живёт внутри открытой модалки

The system SHALL render the toast region inside the topmost open `Dialog` registered through `lib/modal-layer`, SHALL fall back to `document.body` without a modal layer, and SHALL NOT observe `document.body` to discover dialogs.

#### Scenario: Тост из модалки

- **WHEN** `toast` вызван при открытом нативном `<dialog>`
- **THEN** регион тостов порталится внутрь этого диалога, поэтому не попадает под inert и остаётся озвучиваемым и кликабельным

#### Scenario: Нет модалки

- **WHEN** открытых диалогов нет
- **THEN** регион рендерится в `document.body`, а `role="status"`/`alert` и тон не меняются

### Requirement: Одно пустое состояние

The system SHALL render empty states through `StateMessage` and SHALL NOT keep local empty-state markup with its own title/text classes.

#### Scenario: Пустой чат

- **WHEN** в `Chat` нет сообщений и `emptyState` не передан
- **THEN** показывается `StateMessage` с `title=emptyTitle` и `text=emptyText` и ролью `status`, а `emptyState` заменяет его целиком

#### Scenario: Пустой список диалогов

- **WHEN** в `ChatList` нет диалогов или поиск не дал результатов
- **THEN** показывается `StateMessage` с `emptyText` или «Ничего не найдено» без отдельной вёрстки подсказки

#### Scenario: Результаты поиска объявляются

- **WHEN** пользователь вводит запрос в поиск `ChatList`
- **THEN** один постоянный live-region при непустом запросе объявляет «Найдено N» или «Ничего не найдено», без запроса молчит (кроме пустого списка с `emptyText`), не размонтируется при смене результатов, а визуальный `StateMessage` не дублирует объявление

### Requirement: Пункт навигации не бывает мёртвой ссылкой

The system SHALL type `NavItem` as a discriminated union: a leaf requires `href`, a parent requires `children` and MAY omit `href`, and the mobile menu SHALL render a parent as a label rather than an `<a href="#">`.

#### Scenario: Родитель с детьми

- **WHEN** у пункта есть `children`, но нет `href`
- **THEN** на десктопе это `<button>` подменю, в мобильном меню — подпись с ссылками детей, без `<a>` без адреса или с `#`

#### Scenario: Лист без детей

- **WHEN** у пункта нет `children`
- **THEN** `href` обязателен типом, и пункт рендерится ссылкой и на десктопе, и в мобильном меню

### Requirement: Небезопасный href не делает примитив ссылкой

The system SHALL run every `href` rendered as an anchor through `lib/link`, including `Card` and `List` rows.

#### Scenario: Отклонённый href в карточке или строке

- **WHEN** `Card`/`ListRow` получает `href`, который отбросил `safeHref`
- **THEN** элемент не рендерит `<a>`, не получает `data-interactive` и не становится кликабельным; относительные и hash-адреса не меняются, внешние получают `target/rel` из `linkProps`
