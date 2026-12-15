import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Progress } from './progress';
import { LabelsProvider } from '../../lib/labels';

describe('Progress', () => {
  it('называет индикатор переданной подписью', () => {
    render(<Progress value={40} label="Загрузка файла" />);

    expect(screen.getByRole('progressbar', { name: 'Загрузка файла' })).toBeTruthy();
  });

  it('подставляет подпись по умолчанию, когда label не передан', () => {
    render(<Progress value={40} />);

    expect(screen.getByRole('progressbar', { name: 'Прогресс' })).toBeTruthy();
  });

  it('берёт подпись из провайдера', () => {
    render(
      <LabelsProvider labels={{ progress: 'Loading' }}>
        <Progress value={10} />
      </LabelsProvider>
    );

    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeTruthy();
  });
});
