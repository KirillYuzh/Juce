import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Switch } from './switch';

describe('Switch', () => {
  it('рендерит переключатель с подписью и переключает состояние', () => {
    render(<Switch label="Уведомления" />);

    const control = screen.getByRole('switch', { name: 'Уведомления' }) as HTMLInputElement;
    expect(control.type).toBe('checkbox');
    expect(control.checked).toBe(false);

    fireEvent.click(control);
    expect(control.checked).toBe(true);

    fireEvent.click(control);
    expect(control.checked).toBe(false);
  });

  it('учитывает checked и disabled', () => {
    render(<Switch label="Тёмная тема" checked disabled onChange={() => undefined} />);

    const control = screen.getByRole('switch', { name: 'Тёмная тема' }) as HTMLInputElement;
    expect(control.checked).toBe(true);
    expect(control.disabled).toBe(true);
  });

  it('передаёт onChange и имя группы как обычный input', () => {
    const onChange = vi.fn();
    render(<Switch label="Звук" name="sound" onChange={onChange} />);

    const control = screen.getByRole('switch', { name: 'Звук' }) as HTMLInputElement;
    expect(control.name).toBe('sound');

    fireEvent.click(control);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(control.checked).toBe(true);
  });
});
