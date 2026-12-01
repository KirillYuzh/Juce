// Storybook остаётся источником правды по компонентам: документация ссылается
// на конкретную историю, а не переписывает её пропсы. Адрес Storybook задаётся
// явно: PUBLIC_STORYBOOK_URL на сборке, локально это http://localhost:6006.
const STORYBOOK_BASE =
  import.meta.env.PUBLIC_STORYBOOK_URL ??
  (import.meta.env.DEV ? 'http://localhost:6006' : `${import.meta.env.BASE_URL}storybook`);

/** Ссылка на страницу документации истории, например `primitives-button--docs`. */
export function storyUrl(id: string): string {
  return `${STORYBOOK_BASE.replace(/\/$/, '')}/?path=/docs/${id}`;
}
