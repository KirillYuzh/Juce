import { fireEvent, render, screen } from '@testing-library/react';
import { useLayoutEffect, useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Image } from './image';
import { Card, CardMedia } from './card';

describe('Image', () => {
  it('renders the fallback when src is missing', () => {
    const { container } = render(<Image alt="" fallback={<span>Нет изображения</span>} />);

    expect(screen.getByText('Нет изображения')).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-slot="image"]')?.getAttribute('data-state')).toBe(
      'error'
    );
  });

  it('renders the fallback when the image fails to load', () => {
    const onError = vi.fn();
    const { container } = render(
      <Image src="/broken.png" alt="" fallback={<span>Ошибка загрузки</span>} onError={onError} />
    );

    fireEvent.error(container.querySelector('img')!);

    expect(onError).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Ошибка загрузки')).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
  });

  it('keeps the alt text as an accessible name after an error', () => {
    const { container } = render(<Image src="/broken.png" alt="Обложка" />);

    fireEvent.error(container.querySelector('img')!);

    expect(screen.getByRole('img', { name: 'Обложка' })).toBeTruthy();
  });

  it('keeps the alt name when the fallback is plain text', () => {
    const { container } = render(<Image src="/broken.png" alt="Обложка" fallback="Нет обложки" />);

    fireEvent.error(container.querySelector('img')!);

    expect(screen.getByRole('img', { name: 'Обложка' })).toBeTruthy();
  });

  it('keeps the alt name when the fallback is an element', () => {
    const { container } = render(<Image src="/broken.png" alt="Обложка" fallback={<span />} />);

    fireEvent.error(container.querySelector('img')!);

    const root = container.querySelector('[data-slot="image"]');
    expect(root?.getAttribute('role')).toBeNull();
    expect(screen.getByRole('img', { name: 'Обложка' })).toBeTruthy();
    expect(screen.queryByText('Обложка')).toBeNull();
  });

  it('does not turn an interactive fallback into a presentational image', () => {
    const { container } = render(
      <Image
        src="/broken.png"
        alt="Обложка"
        fallback={
          <button type="button" onClick={() => {}}>
            Повторить
          </button>
        }
      />
    );

    fireEvent.error(container.querySelector('img')!);

    const root = container.querySelector('[data-slot="image"]');
    expect(root?.getAttribute('role')).toBeNull();
    expect(root?.getAttribute('aria-label')).toBeNull();
    expect(screen.getByRole('group', { name: 'Обложка' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Повторить' })).toBeTruthy();
    expect(screen.queryByText('Обложка')).toBeNull();
  });

  it('retries when src changes after an error', () => {
    const { container, rerender } = render(
      <Image src="/broken.png" alt="" fallback={<span>Ошибка загрузки</span>} />
    );
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();

    rerender(<Image src="/cover.png" alt="" fallback={<span>Ошибка загрузки</span>} />);

    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/cover.png');
    expect(container.querySelector('[data-slot="image"]')?.getAttribute('data-state')).toBe(
      'loading'
    );
  });

  it('shows loading in the first committed frame after src changes', () => {
    const seen: Array<string | null> = [];

    function Probe({ src }: { src: string }) {
      const ref = useRef<HTMLSpanElement>(null);
      useLayoutEffect(() => {
        const root = ref.current?.querySelector('[data-slot="image"]');
        seen.push(root?.getAttribute('data-state') ?? null);
      });
      return (
        <span ref={ref}>
          <Image src={src} alt="" fallback={<span>Ошибка загрузки</span>} />
        </span>
      );
    }

    const { container, rerender } = render(<Probe src="/broken.png" />);
    fireEvent.error(container.querySelector('img')!);
    seen.length = 0;

    rerender(<Probe src="/cover.png" />);

    expect(seen.at(-1)).toBe('loading');
    expect(screen.queryByText('Ошибка загрузки')).toBeNull();
  });

  it('passes alt, loading and decoding to the img', () => {
    render(<Image src="/cover.png" alt="Обложка" />);

    const img = screen.getByRole('img');
    expect(img.getAttribute('alt')).toBe('Обложка');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
  });

  it('blocks the referrer by default and lets it be overridden', () => {
    const { container, rerender } = render(<Image src="/cover.png" alt="Обложка" />);
    const policy = () => container.querySelector('img')?.getAttribute('referrerpolicy');

    expect(policy()).toBe('no-referrer');

    rerender(<Image src="/cover.png" alt="Обложка" referrerPolicy="origin" />);
    expect(policy()).toBe('origin');
  });

  it('marks an already loaded cached image as loaded after mount', () => {
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const width = vi
      .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
      .mockReturnValue(640);

    const { container } = render(
      <Image src="/cached.png" alt="" placeholder={<span>Загрузка</span>} />
    );

    expect(container.querySelector('[data-slot="image"]')?.getAttribute('data-state')).toBe(
      'loaded'
    );
    expect(screen.queryByText('Загрузка')).toBeNull();

    complete.mockRestore();
    width.mockRestore();
  });

  it('shows the fallback inside CardMedia', () => {
    const { container } = render(
      <Card>
        <CardMedia position="top">
          <Image src="/broken.png" alt="" fallback={<span>Нет обложки</span>} />
        </CardMedia>
      </Card>
    );

    fireEvent.error(container.querySelector('img')!);

    expect(screen.getByText('Нет обложки')).toBeTruthy();
    expect(container.querySelector('[data-slot="card-media"]')).toBeTruthy();
  });
});
