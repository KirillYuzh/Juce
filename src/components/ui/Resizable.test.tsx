import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  drag,
  pairRange,
  type ResizableLimits,
} from './resizable';

function tailwindScale(token: string): number {
  const match = /(\d+(?:\.\d+)?)$/.exec(token);
  if (!match) throw new Error(`нет шкалы в «${token}»`);
  return Number(match[1]) * 4;
}

const wide: ResizableLimits[] = [
  { min: 0, max: 100 },
  { min: 0, max: 100 },
];

describe('pairRange', () => {
  it('intersects the limits of both panels', () => {
    const limits: ResizableLimits[] = [
      { min: 20, max: 80 },
      { min: 10, max: 60 },
    ];
    expect(pairRange([50, 50], 0, limits)).toEqual({ min: 40, max: 80 });
  });

  it('clamps the resulting range to 0..100', () => {
    const limits: ResizableLimits[] = [
      { min: 0, max: 100 },
      { min: 0, max: 120 },
    ];

    expect(pairRange([10, 10], 0, limits)).toEqual({ min: 0, max: 20 });
  });
});

describe('drag', () => {
  it('keeps the pair sum while moving the separator', () => {
    expect(drag([50, 50], 0, 20, wide)).toEqual([70, 30]);
    expect(drag([50, 50], 0, -20, wide)).toEqual([30, 70]);
  });

  it('clamps to both panel limits', () => {
    const limits: ResizableLimits[] = [
      { min: 20, max: 80 },
      { min: 10, max: 60 },
    ];
    expect(drag([50, 50], 0, 100, limits)).toEqual([80, 20]);
    expect(drag([50, 50], 0, -100, limits)).toEqual([40, 60]);
  });

  it('leaves a single panel untouched', () => {
    expect(drag([100], 0, 10, wide)).toEqual([100]);
  });
});

function Panels({ ids }: { ids: string[] }) {
  return (
    <ResizablePanelGroup>
      {ids.map((id) => (
        <ResizablePanel key={id}>{id}</ResizablePanel>
      ))}
    </ResizablePanelGroup>
  );
}

const panelSizes = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="resizable-panel"]')).map(
    (panel) => Number.parseFloat(panel.style.flexBasis)
  );

describe('добавление и удаление панелей', () => {
  it('сохраняет размеры существующих панелей и отдаёт новому остаток', () => {
    const { container, rerender } = render(<Panels ids={['a', 'b', 'c']} />);
    const initial = panelSizes(container);

    rerender(<Panels ids={['a', 'c']} />);
    const afterRemove = panelSizes(container);
    expect(afterRemove[0]).toBeCloseTo(initial[0] ?? 0);
    expect(afterRemove[1]).toBeCloseTo(initial[2] ?? 0);

    rerender(<Panels ids={['a', 'c', 'd']} />);
    const afterAdd = panelSizes(container);

    expect(afterAdd[0]).toBeCloseTo(afterRemove[0] ?? 0);
    expect(afterAdd[1]).toBeCloseTo(afterRemove[1] ?? 0);
    expect(afterAdd[2]).toBeCloseTo(100 - (afterRemove[0] ?? 0) - (afterRemove[1] ?? 0));
  });
});

describe('цель нажатия разделителя', () => {
  it('не уже 24px при видимой линии 1px', () => {
    const { container } = render(
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel>Один</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>Два</ResizablePanel>
      </ResizablePanelGroup>
    );
    const handle = container.querySelector('[data-slot="resizable-handle"]');
    if (!handle) throw new Error('нет разделителя');
    const tokens = handle.className.split(/\s+/);
    const inset = tokens.find((token) => token.startsWith('before:-inset-x-'));
    if (!inset) throw new Error('нет хитзоны');

    expect(tokens).toContain('w-px');
    expect(1 + 2 * Math.abs(tailwindScale(inset))).toBeGreaterThanOrEqual(24);
  });

  it('не ниже 24px в вертикальном режиме', () => {
    const { container } = render(
      <ResizablePanelGroup orientation="vertical">
        <ResizablePanel>Один</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>Два</ResizablePanel>
      </ResizablePanelGroup>
    );
    const handle = container.querySelector('[data-slot="resizable-handle"]');
    if (!handle) throw new Error('нет разделителя');
    const tokens = handle.className.split(/\s+/);
    const inset = tokens.find((token) => token.startsWith('before:-inset-y-'));
    if (!inset) throw new Error('нет хитзоны');

    expect(tokens).toContain('h-px');
    expect(1 + 2 * Math.abs(tailwindScale(inset))).toBeGreaterThanOrEqual(24);
  });
});
