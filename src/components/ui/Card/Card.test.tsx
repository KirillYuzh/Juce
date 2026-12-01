import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card, CardBody, CardFooter, CardTitle } from './Card';
import { DetailCard } from '../../prebuilt/DetailCard';
import { MediaPanel } from '../../prebuilt/MediaPanel';

describe('Card', () => {
  it('renders tone and density as data attributes', () => {
    const { container } = render(
      <Card tone="inverse" density="l">
        <CardBody>
          <CardTitle>Заголовок</CardTitle>
        </CardBody>
      </Card>
    );
    const card = container.querySelector('[data-slot="card"]');
    expect(card?.getAttribute('data-tone')).toBe('inverse');
    expect(card?.getAttribute('data-density')).toBe('l');
  });

  it('renders a link with interactive state when href is set', () => {
    render(
      <Card as="a" href="/go" interactive>
        <CardBody>
          <CardTitle>Диалог</CardTitle>
        </CardBody>
      </Card>
    );
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/go');
    expect(link.hasAttribute('data-interactive')).toBe(true);
  });

  it('renders a link by default when href is set', () => {
    render(
      <Card href="/go" interactive>
        <CardBody>
          <CardTitle>Диалог</CardTitle>
        </CardBody>
      </Card>
    );
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/go');
  });

  it('не превращает карточку в кнопку без href', () => {
    render(
      <Card>
        <CardBody>
          <CardTitle>Диалог</CardTitle>
        </CardBody>
      </Card>
    );
    const card = screen.getByRole('article');

    expect(card.hasAttribute('role')).toBe(false);
    expect(card.hasAttribute('tabindex')).toBe(false);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('keeps the footer on the card surface', () => {
    const { container } = render(
      <Card tone="inverse">
        <CardFooter>Подвал</CardFooter>
      </Card>
    );
    const footer = container.querySelector('[data-slot="card-footer"]');
    expect(footer?.hasAttribute('data-tone')).toBe(false);
  });

  it('drops an unsafe href and its interactive state', () => {
    const { container } = render(
      <Card href="javascript:alert(1)" interactive>
        <CardBody>
          <CardTitle>Опасная</CardTitle>
        </CardBody>
      </Card>
    );

    expect(container.querySelector('a')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
    expect(container.querySelector('[data-slot="card"]')?.hasAttribute('data-interactive')).toBe(
      false
    );
  });

  it('does not render an anchor when as="a" has an unsafe href', () => {
    const { container } = render(
      <Card as="a" href="javascript:alert(1)">
        <CardBody>
          <CardTitle>Опаснаяссылка</CardTitle>
        </CardBody>
      </Card>
    );

    expect(container.querySelector('a')).toBeNull();
    expect(container.firstElementChild?.tagName).toBe('SPAN');
  });

  it('keeps a hash href on the same page', () => {
    render(
      <Card href="#section" interactive>
        <CardBody>
          <CardTitle>Якорь</CardTitle>
        </CardBody>
      </Card>
    );

    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('#section');
    expect(link.hasAttribute('target')).toBe(false);
  });

  it('opens an external href in a new tab', () => {
    render(
      <Card href="https://go.dev/doc" interactive>
        <CardBody>
          <CardTitle>Go</CardTitle>
        </CardBody>
      </Card>
    );

    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('https://go.dev/doc');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer noopener');
  });
});

describe('DetailCard', () => {
  it('renders title, description, tags, meta and link', () => {
    render(
      <DetailCard
        href="/go"
        title="Утечка горутины"
        description="Разбор"
        tags={<span>Go</span>}
        meta={[{ id: 'level', label: 'Уровень', value: 'Senior' }]}
      />
    );
    expect(screen.getByRole('heading')).toBeTruthy();
    expect(screen.getByText('Разбор')).toBeTruthy();
    expect(screen.getByText('Go')).toBeTruthy();
    expect(screen.getByText('Уровень')).toBeTruthy();
    expect(screen.getByText('Senior')).toBeTruthy();
    expect(screen.getByRole('link').getAttribute('href')).toBe('/go');
  });

  it('stays an article without href', () => {
    render(<DetailCard title="Без ссылки" />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('article')).toBeTruthy();
  });

  it('не печатает числовое media как текст', () => {
    const { container } = render(<DetailCard title="Заголовок" media={0} />);
    expect(container.textContent).not.toContain('0');
    expect(container.querySelector('[data-slot="card-media"]')).toBeNull();
  });
});

describe('MediaPanel', () => {
  it('renders media as a side cell without a footer divider', () => {
    const { container } = render(
      <MediaPanel
        title="Платформа"
        text="Текст"
        media={<img alt="" src="/x.png" />}
        links={[{ label: 'Открыть', href: '/go' }]}
      />
    );
    const media = container.querySelector('[data-slot="card-media"]');
    expect(media?.getAttribute('data-position')).toBe('side');
    expect(container.querySelector('[data-slot="card-footer"]')).toBeNull();
    expect(screen.getByRole('link').getAttribute('href')).toBe('/go');
  });

  it('не печатает числовой text как содержимое', () => {
    const { container } = render(<MediaPanel title="Карточка" text={0} />);
    expect(container.textContent).not.toContain('0');
  });
});
