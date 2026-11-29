// Storybook остаётся источником правды по компонентам: документация ссылается
// на конкретную историю, а не переписывает её пропсы.
const STORYBOOK_BASE = import.meta.env.PUBLIC_STORYBOOK_URL ?? 'http://localhost:6006';

/** Ссылка на страницу документации истории, например `primitives-button--docs`. */
export function storyUrl(id: string): string {
  return `${STORYBOOK_BASE}/?path=/docs/${id}`;
}
