import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  EntityWithCards,
  EntityWithCardsCard,
  EntityWithCardsCardImage,
  EntityWithCardsCardName,
  EntityWithCardsDescription,
  EntityWithCardsFooter,
  EntityWithCardsMeta,
  EntityWithCardsName,
} from './EntityWithCards';

function DemoRow() {
  return (
    <EntityWithCards>
      <EntityWithCardsName>Анна Смирнова</EntityWithCardsName>
      <EntityWithCardsDescription>Доцент</EntityWithCardsDescription>
      <EntityWithCardsMeta icon={<span data-testid="icon" />}>
        Университет, Москва
      </EntityWithCardsMeta>
      <EntityWithCardsFooter>
        <button type="button">Подписаться</button>
      </EntityWithCardsFooter>
      <EntityWithCardsCard href="/persons/1" aria-label="Алгоритмы">
        <EntityWithCardsCardImage src="/cover.webp" alt="Обложка" />
        <EntityWithCardsCardName>Алгоритмы</EntityWithCardsCardName>
      </EntityWithCardsCard>
    </EntityWithCards>
  );
}

describe('EntityWithCards', () => {
  it('собирается из примитивов с контрактными data-slot', () => {
    const { container } = render(<DemoRow />);

    for (const slot of [
      'entity-with-cards',
      'entity-with-cards-name',
      'entity-with-cards-description',
      'entity-with-cards-meta',
      'entity-with-cards-footer',
      'entity-with-cards-card',
      'entity-with-cards-card-image',
      'entity-with-cards-card-name',
    ]) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    }

    expect(screen.getByRole('heading', { level: 3, name: 'Анна Смирнова' })).toBeTruthy();
    expect(container.querySelector('[data-slot="entity-with-cards-footer"]')?.className).toContain(
      'mt-auto'
    );
    expect(screen.getByTestId('icon')).toBeTruthy();
  });

  it('карточка становится ссылкой с href и остаётся div без него', () => {
    const { rerender, container } = render(<DemoRow />);
    const link = screen.getByRole('link', { name: 'Алгоритмы' });

    expect(link.getAttribute('href')).toBe('/persons/1');
    expect(link.querySelector('img')?.getAttribute('alt')).toBe('Обложка');

    rerender(
      <EntityWithCards>
        <EntityWithCardsCard>
          <EntityWithCardsCardName>Без ссылки</EntityWithCardsCardName>
        </EntityWithCardsCard>
      </EntityWithCards>
    );

    expect(screen.queryByRole('link')).toBeNull();
    expect(container.querySelector('[data-slot="entity-with-cards-card"]')?.tagName).toBe('DIV');
  });

  it('имя карточки белое и проявляется при hover/focus карточки', () => {
    render(<DemoRow />);
    const name = screen.getByText('Алгоритмы');

    expect(name.className).toContain('text-white');
    expect(name.className).toContain('group-hover/work:opacity-100');
    expect(name.className).toContain('group-focus-visible/work:opacity-100');
  });
});
