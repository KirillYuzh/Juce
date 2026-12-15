import { useEffect, useLayoutEffect, type CSSProperties, type RefObject } from 'react';

export type RadiusValue = 'xxs' | 'xs' | 's' | 'm' | 'l' | 'pill';

const RADIUS_TOKEN: Record<RadiusValue, string> = {
  xxs: 'var(--tb-radius-xxs)',
  xs: 'var(--tb-radius-xs)',
  s: 'var(--tb-radius-s)',
  m: 'var(--tb-radius-m)',
  l: 'var(--tb-radius-l)',
  pill: 'var(--tb-radius-pill)',
};

/**
 * Радиус ребёнка внутри скруглённого родителя.
 *
 * Формула из «Your Radius Nesting Guide» (Hype4): `inner = outer - padding`.
 * Если разница не положительна, концентричность теряется: гайд предлагает
 * подобрать маленький радиус на глаз (1–4px), здесь берём собственный радиус
 * компонента, чтобы не превращать кнопки и поля в квадраты.
 */
export function nestedRadius(parentRadius: number, padding: number, ownRadius: number): number {
  if (!(parentRadius > 0)) return ownRadius;
  const gap = padding > 0 ? padding : 0;
  const inner = parentRadius - gap;
  return inner > 0 ? inner : ownRadius;
}

function parsePx(value: string): number | null {
  if (!value.endsWith('px')) return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Читает у прямого родителя `--tb-radius-parent` и `--tb-radius-parent-padding`
 * и ставит ребёнку `--tb-radius` по формуле `parent - padding`.
 * Явный проп `radius` отключает расчёт.
 */
export function useNestedRadius(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useIsoLayoutEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!element || !parent || !enabled) return;

    // `borderTopLeftRadius` уже учитывает `--tb-radius`, поставленный прошлым
    // прогоном. Снимаем его, иначе собственный радиус читается как вычисленный
    // и значение скачет между вложенным и классовым.
    element.style.removeProperty('--tb-radius');

    const parentStyle = getComputedStyle(parent);
    const parentRadius = parsePx(parentStyle.getPropertyValue('--tb-radius-parent').trim());
    if (parentRadius === null) return;

    const padding = parsePx(parentStyle.getPropertyValue('--tb-radius-parent-padding')) ?? 0;
    const ownRadius = parsePx(getComputedStyle(element).borderTopLeftRadius);
    if (ownRadius === null) return;

    const value = nestedRadius(parentRadius, padding, ownRadius);
    if (value !== ownRadius) element.style.setProperty('--tb-radius', `${value}px`);
  }, [ref, enabled]);
}

export function radiusStyle(
  radius: RadiusValue | undefined,
  style?: CSSProperties
): CSSProperties | undefined {
  if (radius === undefined) return style;
  return { ...style, '--tb-radius': RADIUS_TOKEN[radius] } as CSSProperties;
}
