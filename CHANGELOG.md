# Changelog

Формат по [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/), версии по [SemVer](https://semver.org/lang/ru/).

## [0.6.1] - 2026-11-29

### Добавлено

- `LabelsProvider`, `useLabels` и `defaultLabels`: приложение переопределяет сгенерированные тексты и доступные имена одним провайдером.
- `Chat`: `header` заменяет шапку целиком, `emptyState` заменяет пустое состояние, `conversationKey` сбрасывает прокрутку при смене диалога.
- `radius` принимает только токены `'inset' | 'xxs' | 'xs' | 's' | 'm' | 'l' | 'pill'`.
- Сайт документации на Astro Starlight: RU и EN, полнотекстовый поиск Pagefind, граф слоёв на React Flow. Storybook публикуется рядом с сайтом.
- `npm run check:docs` проверяет паритет локалей, ссылки на истории и правила текста.

### Изменено

- Шкала `Heading` 36/30/24/20/18/16 с весами 800/700/700/600/600/600.
- Шкала `Text` и полей ввода 12/13/15/17/20, высоты полей 56/44/36 px, с плавающей подписью 56/52/44 px.
- `Chat` держит одну шкалу 15/13/12.
- Ожидание ответа рисуют три `Skeleton` из `components/ui/Display`.
- Меню действий в `ChatList` стоит по центру строки.

### Удалено

- Класс `.dark`: тема задаётся только `data-theme`.
- Проп `Chat.pendingLabel`.
- Продуктовые тексты по умолчанию в `Chat`: `title`, `subtitle`, `placeholder`, `emptyTitle`, `emptyText`, `footnote`, `authorName`, `authorInitials`.

### Исправлено

- Поля ввода: `padding-inline` больше не зависит от радиуса, текст не обрезается при `radius="inset"`.
- Заголовок чата берёт размер из своей роли, а не из уровня `Heading`.
- `Sidebar` и `Dialog` работают на нативном `<dialog>` с `showModal()`.
- У графа на React Flow видны рёбра: слой рёбер получает размер.
- Тост об успешном удалении больше не объявляется как ошибка.

### Миграция с 0.6.0

`pendingLabel` удалён. Скелетоны показываются всегда, а текст статуса задаётся словарём:

```tsx
// было
<Chat pendingLabel="Собираю ответ…" />

// стало
<LabelsProvider labels={{ pendingAnswer: 'Собираю ответ…' }}>
  <Chat />
</LabelsProvider>
```

`Chat` больше не подставляет продуктовые тексты. Передайте их сами:

```tsx
<Chat
  title="Ассистент"
  subtitle="Помогает с кодом"
  placeholder="Спросите про код…"
  emptyTitle="Чем помочь?"
  emptyText="Опишите задачу и приложите файл."
  footnote="Проверяйте ответы по первоисточникам."
  messages={messages}
  onSend={send}
/>
```

Тема ставится атрибутом `data-theme` на `<html>`, класс `.dark` больше не читается. Список значений в `THEMES` из `juce-ui`.

## [0.6.0]

Первый публичный выпуск кита: примитивы, AI-компоненты, блоки, страницы и Storybook.
