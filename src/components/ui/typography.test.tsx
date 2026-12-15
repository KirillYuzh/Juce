import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Callout } from './callout';
import { Heading } from './heading';
import { InlineCode } from './inline-code';
import { ListItem, OrderedList, UnorderedList } from './lists';
import { Quote } from './quote';
import { Text } from './text';

describe('Heading', () => {
  it('renders the tag that matches the visual level', () => {
    render(<Heading level={3}>Подзаголовок</Heading>);

    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading.tagName).toBe('H3');
    expect(heading.classList.contains('text-h3')).toBe(true);
  });

  it('overrides the tag with as', () => {
    render(
      <Heading level={1} as="h2">
        Визуально первый
      </Heading>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.tagName).toBe('H2');
    expect(heading.classList.contains('text-h1')).toBe(true);
  });
});

describe('Text', () => {
  it('applies size, tone and weight classes', () => {
    render(
      <Text size="l" tone="secondary" weight="bold">
        Текст
      </Text>
    );

    const text = screen.getByText('Текст');
    expect(text.tagName).toBe('P');
    expect(text.classList.contains('text-l')).toBe(true);
    expect(text.classList.contains('text-muted-foreground')).toBe(true);
    expect(text.classList.contains('font-bold')).toBe(true);
  });

  it('changes the rendered tag', () => {
    render(
      <Text as="span" tone="error">
        Ошибка
      </Text>
    );

    expect(screen.getByText('Ошибка').tagName).toBe('SPAN');
    expect(screen.getByText('Ошибка').classList.contains('text-error-text')).toBe(true);
  });

  it('renders an anchor with the link tone when href is set', () => {
    render(<Text href="/docs">Документация</Text>);

    const link = screen.getByRole('link', { name: 'Документация' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.classList.contains('text-link')).toBe(true);
    expect(link.classList.contains('underline')).toBe(true);
  });

  it('removes the static underline with variant hover', () => {
    render(
      <Text href="/docs" variant="hover">
        Документация
      </Text>
    );

    const link = screen.getByRole('link', { name: 'Документация' });
    expect(link.classList.contains('no-underline')).toBe(true);
    expect(link.classList.contains('hover:underline')).toBe(true);
    expect(link.classList.contains('underline')).toBe(false);
  });

  it('opens an external href in a new tab', () => {
    render(<Text href="https://example.com/docs">Документация</Text>);

    const link = screen.getByRole('link', { name: 'Документация' });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer noopener');
  });

  it('keeps a mailto href as a plain link', () => {
    render(<Text href="mailto:help@juce.edu">Написать</Text>);

    const link = screen.getByRole('link', { name: 'Написать' });
    expect(link.getAttribute('href')).toBe('mailto:help@juce.edu');
    expect(link.getAttribute('target')).toBeNull();
  });

  it('drops the anchor for an unsafe href, keeping the typography', () => {
    render(
      <Text href="javascript:alert(1)" size="l" weight="bold">
        Опасная ссылка
      </Text>
    );

    const text = screen.getByText('Опасная ссылка');
    expect(text.tagName).toBe('P');
    expect(text.closest('a')).toBeNull();
    expect(text.hasAttribute('href')).toBe(false);
    expect(text.classList.contains('text-l')).toBe(true);
    expect(text.classList.contains('font-bold')).toBe(true);
    expect(text.classList.contains('underline')).toBe(false);
  });

  it('keeps the paragraph tag without href', () => {
    render(<Text>Обычный текст</Text>);

    const text = screen.getByText('Обычный текст');
    expect(text.tagName).toBe('P');
    expect(text.classList.contains('text-foreground')).toBe(true);
    expect(text.classList.contains('underline')).toBe(false);
  });
});

describe('Quote', () => {
  it('renders the citation in a footer', () => {
    render(<Quote cite="Команда Juce">Цитата</Quote>);

    expect(screen.getByText('Цитата').tagName).toBe('BLOCKQUOTE');
    expect(screen.getByText('Команда Juce').tagName).toBe('CITE');
  });
});

describe('Callout', () => {
  it('uses role alert for errors', () => {
    render(<Callout tone="error">Сборка упала</Callout>);

    expect(screen.getByRole('alert').textContent).toContain('Сборка упала');
  });

  it('uses role note by default', () => {
    render(<Callout>Сборка прошла</Callout>);

    expect(screen.getByRole('note').textContent).toContain('Сборка прошла');
  });

  it('lets the caller override the role', () => {
    render(
      <Callout tone="error" role="status">
        Сборка упала
      </Callout>
    );

    expect(screen.getByRole('status').textContent).toContain('Сборка упала');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('renders the info tone with the note roles', () => {
    const { container } = render(
      <>
        <Callout tone="info">Информация</Callout>
        <Callout tone="note">Заметка</Callout>
      </>
    );

    const info = container.querySelector('[data-tone="info"]');
    const note = container.querySelector('[data-tone="note"]');
    if (!info || !note) throw new Error('Callout не отрендерен');

    expect(info.className).toBe(note.className);
    expect(info.querySelector('svg')?.getAttribute('width')).toBe('20');
  });

  it('uses role note for the remaining tones', () => {
    render(<Callout tone="note">Полезно знать</Callout>);

    expect(screen.getByRole('note').textContent).toContain('Полезно знать');
  });

  it('renders the action as a primary button next to the text', () => {
    const onClick = vi.fn();
    const { container } = render(
      <Callout tone="error" title="Ошибка" action={{ label: 'Повторить', onClick }}>
        Сборка упала
      </Callout>
    );

    const button = screen.getByRole('button', { name: 'Повторить' });
    expect(button.classList.contains('bg-primary')).toBe(true);
    expect(button.classList.contains('text-primary-foreground')).toBe(true);
    expect(button.classList.contains('h-8')).toBe(true);
    expect(container.querySelector('[data-slot="callout-row"]')).toBeTruthy();

    button.click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('Lists', () => {
  it('renders ordered and unordered lists', () => {
    const { container } = render(
      <>
        <OrderedList start={3}>
          <ListItem>Третий</ListItem>
        </OrderedList>
        <UnorderedList>
          <ListItem>Пункт</ListItem>
        </UnorderedList>
      </>
    );

    const ordered = container.querySelector('ol');
    const unordered = container.querySelector('ul');
    expect(ordered?.getAttribute('start')).toBe('3');
    expect(ordered?.classList.contains('list-decimal')).toBe(true);
    expect(unordered?.classList.contains('list-disc')).toBe(true);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});

describe('InlineCode', () => {
  it('renders a code element', () => {
    render(<InlineCode>npm run check</InlineCode>);

    const code = screen.getByText('npm run check');
    expect(code.tagName).toBe('CODE');
    expect(code.classList.contains('font-mono')).toBe(true);
  });
});
