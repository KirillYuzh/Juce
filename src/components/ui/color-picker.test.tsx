import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { normalizeHex, ColorPicker } from './color-picker';

describe('ColorPicker', () => {
  it('рисует палитру как radiogroup и отмечает выбранный цвет', () => {
    render(<ColorPicker defaultValue="#ff6574" />);

    expect(screen.getByRole('radiogroup', { name: 'Цвет' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: '#ff6574' }).getAttribute('aria-checked')).toBe(
      'true'
    );
  });

  it('вызывает onChange при клике по свотчу', () => {
    const onChange = vi.fn();
    render(<ColorPicker value="#ff6574" onChange={onChange} />);

    fireEvent.click(screen.getByRole('radio', { name: '#006fee' }));

    expect(onChange).toHaveBeenCalledWith('#006fee');
  });

  it('принимает сокращённый HEX и разворачивает его', () => {
    const onChange = vi.fn();
    render(<ColorPicker value="#ff6574" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox', { name: 'HEX-код цвета' }), {
      target: { value: '#abc' },
    });

    expect(onChange).toHaveBeenCalledWith('#aabbcc');
  });

  it('не отправляет невалидный HEX', () => {
    const onChange = vi.fn();
    render(<ColorPicker value="#ff6574" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox', { name: 'HEX-код цвета' }), {
      target: { value: 'nope' },
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('помечает невалидный HEX ошибкой и не откатывает его молча', () => {
    render(<ColorPicker value="#ff6574" onChange={vi.fn()} />);
    const input = screen.getByRole('textbox', { name: 'HEX-код цвета' });

    fireEvent.change(input, { target: { value: 'nope' } });

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('HEX');

    fireEvent.blur(input);

    expect((input as HTMLInputElement).value).toBe('nope');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('снимает ошибку, когда HEX снова валидный', () => {
    render(<ColorPicker defaultValue="#ff6574" onChange={vi.fn()} />);
    const input = screen.getByRole('textbox', { name: 'HEX-код цвета' });

    fireEvent.change(input, { target: { value: 'nope' } });
    fireEvent.change(input, { target: { value: '#abc' } });

    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.blur(input);

    expect((input as HTMLInputElement).value).toBe('#aabbcc');
  });

  it('двигает выбор стрелками', () => {
    const onChange = vi.fn();
    render(<ColorPicker value="#ff6574" onChange={onChange} colors={['#ff6574', '#006fee']} />);

    fireEvent.keyDown(screen.getByRole('radio', { name: '#ff6574' }), { key: 'ArrowRight' });

    expect(onChange).toHaveBeenCalledWith('#006fee');
  });

  it('сохраняет фокус при переходе от кастомного цвета к пресету', () => {
    render(<ColorPicker defaultValue="#aabbcc" colors={['#ff6574', '#006fee']} />);

    const custom = screen.getByRole('radio', { name: '#aabbcc' });
    custom.focus();
    fireEvent.keyDown(custom, { key: 'ArrowRight' });

    expect(document.activeElement).toBe(screen.getByRole('radio', { name: '#ff6574' }));
  });

  it('дедуплицирует повторяющиеся цвета палитры', () => {
    render(
      <ColorPicker value="#ff6574" onChange={vi.fn()} colors={['#ff6574', '#FF6574', '#006fee']} />
    );

    const labels = screen.getAllByRole('radio').map((node) => node.getAttribute('aria-label'));
    expect(labels).toEqual(['#ff6574', '#006fee']);
  });

  it('оставляет один tab-стоп и порядок свотчей при смене выбранного цвета', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ColorPicker value="#aabbcc" onChange={onChange} colors={['#ff6574', '#006fee']} />
    );

    rerender(<ColorPicker value="#ff6574" onChange={onChange} colors={['#ff6574', '#006fee']} />);

    const radios = screen.getAllByRole('radio');
    expect(radios.map((node) => node.getAttribute('aria-label'))).toEqual(['#ff6574', '#006fee']);
    expect(radios.filter((node) => node.tabIndex === 0)).toHaveLength(1);
  });

  it('отбрасывает невалидные пресеты', () => {
    render(<ColorPicker value="#ff6574" colors={['nope', '#ff6574', 'rgb(1,2,3)', '#006fee']} />);

    const labels = screen.getAllByRole('radio').map((node) => node.getAttribute('aria-label'));
    expect(labels).toEqual(['#ff6574', '#006fee']);
  });

  it('пустая палитра не даёт чёрный свотч', () => {
    render(<ColorPicker colors={[]} />);

    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.queryByRole('radio', { name: '#000000' })).toBeNull();
  });

  it('без defaultValue отмечает первый пресет, чтобы у группы был tab-стоп', () => {
    render(<ColorPicker colors={['#ff6574', '#006fee']} />);

    const radios = screen.getAllByRole('radio');
    expect(radios[0]?.getAttribute('aria-checked')).toBe('true');
    expect(radios.filter((node) => node.tabIndex === 0)).toHaveLength(1);
  });

  it('не подставляет литерал для выбранного цвета, который не парсится', () => {
    render(<ColorPicker value="nope" colors={['#ff6574']} />);

    expect(screen.queryByRole('radio', { name: 'nope' })).toBeNull();
    expect(screen.queryByRole('radio', { name: '#000000' })).toBeNull();
    expect(screen.getAllByRole('radio').filter((node) => node.tabIndex === 0)).toHaveLength(1);
    expect((screen.getByRole('textbox', { name: 'HEX-код цвета' }) as HTMLInputElement).value).toBe(
      'nope'
    );
  });

  it('нормализует HEX', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex('ff6574')).toBe('#ff6574');
    expect(normalizeHex('nope')).toBeNull();
  });

  it('принимает короткий и длинный HEX с альфой', () => {
    expect(normalizeHex('#abc')).toBe('#aabbcc');
    expect(normalizeHex('#abcd')).toBe('#aabbccdd');
    expect(normalizeHex('#aabbccdd')).toBe('#aabbccdd');
    expect(normalizeHex('#GGGG')).toBeNull();
  });
});
