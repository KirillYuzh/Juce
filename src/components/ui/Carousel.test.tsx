import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from './Carousel';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

function ruleBody(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const body = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(css)?.[1];
  if (body === undefined) throw new Error(`нет правила «${selector}»`);
  return body;
}

function px(body: string, property: string): number {
  const value = new RegExp(`${property}:\\s*(-?\\d+)px`).exec(body)?.[1];
  if (value === undefined) throw new Error(`нет «${property}» в px: ${body}`);
  return Number(value);
}

const cssSource = read('src/components/ui/Carousel.module.css');
const structureSource = read('src/styles/structure.css');

describe('Carousel: цели нажатия точек', () => {
  it('хитзона точки не меньше 24×24 при визуальных 6×6', () => {
    const dot = ruleBody(cssSource, '.dot');
    const hit = ruleBody(cssSource, '.dot::after');
    const inset = -px(hit, 'inset');

    expect(dot).toContain('position: relative');
    expect(px(dot, 'width') + 2 * inset).toBeGreaterThanOrEqual(24);
    expect(px(dot, 'height') + 2 * inset).toBeGreaterThanOrEqual(24);
  });

  it('хитзоны соседних точек не накладываются', () => {
    const inset = -px(ruleBody(cssSource, '.dot::after'), 'inset');
    const token = /gap:\s*var\((--tb-space-\d+)\)/.exec(ruleBody(cssSource, '.dots'))?.[1];
    if (token === undefined) throw new Error('gap точек задан не токеном --tb-space-*');
    const gap = Number(new RegExp(`${token}:\\s*(\\d+)px`).exec(structureSource)?.[1]);

    expect(gap).toBeGreaterThanOrEqual(2 * inset);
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
