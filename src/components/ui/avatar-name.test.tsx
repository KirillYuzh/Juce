import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AvatarName } from './avatar-name';
import { LabelsProvider } from '../../lib/labels';

describe('AvatarName', () => {
  it('рисует переданное имя и изображение', () => {
    const { container } = render(
      <AvatarName src="/external/avatar-1.webp" name="Анна Смирнова" />
    );
    const image = container.querySelector('img');

    expect(screen.getByText('Анна Смирнова')).toBeTruthy();
    expect(image?.getAttribute('src')).toBe('/external/avatar-1.webp');
    expect(image?.getAttribute('alt')).toBe('Анна Смирнова');
  });

  it('показывает «Без имени» и «БИ», когда имени нет', () => {
    const { container } = render(<AvatarName />);

    expect(screen.getByText('Без имени')).toBeTruthy();
    expect(container.querySelector('[data-slot="avatar"]')?.textContent).toBe('БИ');
  });

  it('берёт инициалы из имени, если initials не переданы', () => {
    const { container } = render(<AvatarName name="Анна Смирнова" />);

    expect(container.querySelector('[data-slot="avatar"]')?.textContent).toBe('АС');
  });

  it('берёт запасное имя из LabelsProvider', () => {
    const { container } = render(
      <LabelsProvider labels={{ anonymousUser: 'Anonymous' }}>
        <AvatarName />
      </LabelsProvider>
    );

    expect(screen.getByText('Anonymous')).toBeTruthy();
    expect(container.querySelector('[data-slot="avatar"]')?.textContent).toBe('A');
  });
});
