import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  type CarouselApi,
} from './carousel';

function tailwindScale(token: string): number {
  const match = /(\d+(?:\.\d+)?)$/.exec(token);
  if (!match) throw new Error(`нет шкалы в «${token}»`);
  return Number(match[1]) * 4;
}

describe('Carousel: цели нажатия точек', () => {
  function renderDots() {
    const { container } = render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Один</CarouselItem>
          <CarouselItem>Два</CarouselItem>
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    );
    const dots = Array.from(container.querySelectorAll('[data-slot="carousel-dot"]'));
    return { container, dots };
  }

  it('хитзона точки не меньше 24×24 при визуальных 6×6', () => {
    const { dots } = renderDots();
    expect(dots).toHaveLength(2);
    const dot = dots[1];
    if (!dot) throw new Error('нет точки');
    const tokens = dot.className.split(/\s+/);
    const hit = tokens.find((token) => token.startsWith('after:-inset-'));
    if (!hit) throw new Error('нет хитзоны');

    const side = tailwindScale(
      tokens.find((token) => token === 'h-1.5') ?? tokens.find((token) => token === 'w-1.5') ?? ''
    );
    expect(tokens).toContain('h-1.5');
    expect(tokens).toContain('w-1.5');
    expect(side + 2 * Math.abs(tailwindScale(hit))).toBeGreaterThanOrEqual(24);
  });

  it('хитзоны соседних точек не накладываются', () => {
    const { container } = renderDots();
    const dot = container.querySelector('[data-slot="carousel-dot"]');
    const group = container.querySelector('[data-slot="carousel-dots"]');
    if (!dot || !group) throw new Error('нет точек');
    const hit = dot.className.split(/\s+/).find((token) => token.startsWith('after:-inset-'));
    const gap = group.className.split(/\s+/).find((token) => token.startsWith('gap-'));
    if (!hit || !gap) throw new Error('нет gap или хитзоны');

    expect(tailwindScale(gap)).toBeGreaterThanOrEqual(2 * Math.abs(tailwindScale(hit)));
  });
});

describe('Carousel: роли на русском', () => {
  function Demo(props: { roleDescription?: string; slideRoleDescription?: string }) {
    return (
      <Carousel aria-label="Фотографии" {...props}>
        <CarouselContent>
          <CarouselItem>Первый</CarouselItem>
          <CarouselItem>Второй</CarouselItem>
        </CarouselContent>
      </Carousel>
    );
  }

  const descriptions = (role: string) =>
    screen.getAllByRole(role).map((node) => node.getAttribute('aria-roledescription'));

  it('по умолчанию называет роли по-русски', () => {
    render(<Demo />);

    expect(descriptions('region')).toEqual(['карусель']);
    expect(screen.getByRole('region', { name: 'Фотографии' })).toBeTruthy();
    expect(descriptions('group')).toEqual(['слайд', 'слайд']);
  });

  it('принимает свои подписи ролей', () => {
    render(<Demo roleDescription="галерея" slideRoleDescription="фотография" />);

    expect(descriptions('region')).toEqual(['галерея']);
    expect(descriptions('group')).toEqual(['фотография', 'фотография']);
  });
});

describe('Carousel: клавиатура внутри слайда', () => {
  it('не листает по стрелкам, когда целевой элемент — вложенное поле', () => {
    const captured: { api?: CarouselApi } = {};
    const { container } = render(
      <Carousel
        setApi={(next) => {
          captured.api = next;
        }}
      >
        <CarouselContent>
          <CarouselItem>
            <input aria-label="Поле" />
          </CarouselItem>
          <CarouselItem>Второй</CarouselItem>
        </CarouselContent>
      </Carousel>
    );

    const api = captured.api;
    if (!api) throw new Error('Carousel не передал api');
    const scrollNext = vi.spyOn(api, 'scrollNext').mockImplementation(() => {});
    const viewport = container.querySelector('[tabindex="0"]');
    if (!viewport) throw new Error('нет viewport');

    fireEvent.keyDown(screen.getByLabelText('Поле'), { key: 'ArrowRight' });
    expect(scrollNext).not.toHaveBeenCalled();

    fireEvent.keyDown(viewport, { key: 'ArrowRight' });
    expect(scrollNext).toHaveBeenCalledTimes(1);
  });
});

describe('CarouselItem', () => {
  it('считает позиции по количеству детей в рендере', () => {
    render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Один</CarouselItem>
          <CarouselItem>Два</CarouselItem>
          <CarouselItem>Три</CarouselItem>
          <CarouselItem>Четыре</CarouselItem>
        </CarouselContent>
      </Carousel>
    );

    expect(screen.getByRole('group', { name: '1 из 4' })).toBeTruthy();
    expect(screen.getByRole('group', { name: '4 из 4' })).toBeTruthy();
  });

  it('пересчитывает подписи после уменьшения количества слайдов', () => {
    const { rerender } = render(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Один</CarouselItem>
          <CarouselItem>Два</CarouselItem>
          <CarouselItem>Три</CarouselItem>
        </CarouselContent>
      </Carousel>
    );
    expect(screen.getByRole('group', { name: '3 из 3' })).toBeTruthy();

    rerender(
      <Carousel>
        <CarouselContent>
          <CarouselItem>Один</CarouselItem>
        </CarouselContent>
      </Carousel>
    );

    expect(screen.getByRole('group', { name: '1 из 1' })).toBeTruthy();
  });
});
