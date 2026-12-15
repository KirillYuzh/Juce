import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Radio } from './radio';

describe('Radio', () => {
  it('выбирает только один радио-переключатель в группе name', () => {
    render(
      <>
        <Radio name="plan" value="a" label="Базовый" defaultChecked />
        <Radio name="plan" value="b" label="Про" />
      </>
    );

    const first = screen.getByRole('radio', { name: 'Базовый' }) as HTMLInputElement;
    const second = screen.getByRole('radio', { name: 'Про' }) as HTMLInputElement;
    expect(first.type).toBe('radio');
    expect(first.checked).toBe(true);
    expect(second.checked).toBe(false);

    fireEvent.click(second);
    expect(first.checked).toBe(false);
    expect(second.checked).toBe(true);
  });

  it('учитывает checked и не меняет disabled', () => {
    const onChange = vi.fn();
    render(
      <Radio name="plan" value="a" label="Базовый" checked disabled onChange={onChange} />
    );

    const control = screen.getByRole('radio', { name: 'Базовый' }) as HTMLInputElement;
    expect(control.checked).toBe(true);
    expect(control.disabled).toBe(true);

    fireEvent.click(control);
    expect(control.checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('передаёт onChange при выборе', () => {
    const onChange = vi.fn();
    render(<Radio name="plan" value="a" label="Базовый" onChange={onChange} />);

    const control = screen.getByRole('radio', { name: 'Базовый' }) as HTMLInputElement;
    fireEvent.click(control);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(control.checked).toBe(true);
  });
});
