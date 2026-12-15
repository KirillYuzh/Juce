import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Input } from './input';
import { Select } from './select';

describe('Select', () => {
  const options = [
    { value: 'java', label: 'Java' },
    { value: 'go', label: 'Go' },
  ];

  const scrollCalls: { target: Element; options?: ScrollIntoViewOptions }[] = [];

  beforeEach(() => {
    scrollCalls.length = 0;
    Element.prototype.scrollIntoView = function (
      this: Element,
      options?: boolean | ScrollIntoViewOptions
    ) {
      scrollCalls.push({
        target: this,
        options: typeof options === 'object' ? options : undefined,
      });
    };
  });

  it('возвращает фокус на триггер после Escape', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    const list = screen.getByRole('listbox');
    expect(document.activeElement).toBe(list);

    fireEvent.keyDown(list, { key: 'Escape' });

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('не отбирает фокус у поля, в которое кликнули', () => {
    render(
      <>
        <Select label="Язык" options={options} />
        <Input placeholder="Почта" />
      </>
    );
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole('listbox'));

    const input = screen.getByRole('textbox', { name: 'Почта' });
    input.focus();
    fireEvent.pointerDown(input);

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('возвращает фокус на триггер при закрытии по Tab', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Tab' });

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('прокручивает список к активному пункту', () => {
    const many = Array.from({ length: 20 }, (_, index) => ({
      value: `v${index}`,
      label: `Опция ${index}`,
    }));
    render(<Select label="Язык" options={many} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });

    const last = scrollCalls[scrollCalls.length - 1];
    expect(last.target).toBe(document.getElementById(`${trigger.id}-1`));
    expect(last.options).toEqual({ block: 'nearest' });
  });

  it('отправляет значение в форме через hidden input', () => {
    render(
      <form data-testid="form">
        <Select name="lang" label="Язык" options={options} defaultValue="go" />
      </form>
    );
    const form = screen.getByTestId('form') as HTMLFormElement;

    expect(new FormData(form).get('lang')).toBe('go');
    expect(screen.getByRole('button', { name: 'Язык' }).hasAttribute('name')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Язык' }));
    fireEvent.click(screen.getByRole('option', { name: 'Java' }));

    expect(new FormData(form).get('lang')).toBe('java');
  });

  it('не открывает пустой список', () => {
    render(<Select label="Язык" options={[]} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('показывает пустое состояние, пока ничего не выбрано', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    expect(trigger.textContent).toContain('Выберите');

    fireEvent.click(trigger);
    const marked = screen
      .getAllByRole('option')
      .filter((option) => option.getAttribute('aria-selected') === 'true');

    expect(marked).toHaveLength(0);
  });

  it('отправляет пустую строку, пока ничего не выбрано', () => {
    render(
      <form data-testid="form">
        <Select name="lang" label="Язык" options={options} />
      </form>
    );
    const form = screen.getByTestId('form') as HTMLFormElement;

    expect(new FormData(form).get('lang')).toBe('');
  });

  it('показывает defaultValue как выбранное значение', () => {
    render(<Select label="Язык" options={options} defaultValue="go" />);

    expect(screen.getByRole('button', { name: 'Язык' }).textContent).toContain('Go');
  });

  it('сохраняет выбранное значение, когда опции приходят позже', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Select label="Язык" options={[options[0]]} defaultValue="go" onChange={onChange} />
    );

    rerender(<Select label="Язык" options={options} defaultValue="go" onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Язык' }).textContent).toContain('Go');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('не стирает выбор пользователя при обновлении опций', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Select label="Язык" options={options} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Язык' }));
    fireEvent.click(screen.getByRole('option', { name: 'Go' }));
    expect(onChange).toHaveBeenLastCalledWith('go');

    rerender(<Select label="Язык" options={[options[0]]} onChange={onChange} />);

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('вызывает onChange только при выборе, не на монтировании и обновлении опций', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Select label="Язык" options={options} onChange={onChange} />);

    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <Select
        label="Язык"
        options={[...options, { value: 'rust', label: 'Rust' }]}
        onChange={onChange}
      />
    );
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Язык' }));
    fireEvent.click(screen.getByRole('option', { name: 'Rust' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('rust');
  });

  it('не пишет в родителя, если controlled value отсутствует в опциях', () => {
    const onChange = vi.fn();
    render(<Select label="Язык" options={options} value="rust" onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Язык' }).textContent).toContain('Выберите');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('не выбирает значение, которого нет в опциях, и возвращает его с опциями', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Select label="Язык" options={options} defaultValue="go" onChange={onChange} />
    );
    expect(screen.getByRole('button', { name: 'Язык' }).textContent).toContain('Go');

    rerender(<Select label="Язык" options={[options[0]]} defaultValue="go" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    expect(trigger.textContent).toContain('Выберите');
    expect(trigger.textContent).not.toContain('Java');
    expect(onChange).not.toHaveBeenCalled();

    rerender(<Select label="Язык" options={options} defaultValue="go" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Язык' }).textContent).toContain('Go');
  });

  it('закрывает список по Escape с триггера и возвращает фокус триггеру', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeTruthy();

    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'Escape' });

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('закрывает список по Tab и возвращает фокус на триггер', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'Tab' });

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('композирует потребительские onClick/onKeyDown и уважает defaultPrevented', () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault());
    render(<Select label="Язык" options={options} onClick={onClick} onKeyDown={onKeyDown} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('выбирает опцию мышью и Enter, держит aria-expanded и aria-activedescendant', () => {
    const onChange = vi.fn();
    render(<Select label="Язык" options={options} onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    const list = screen.getByRole('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(list.id).toBe(`${trigger.id}-listbox`);
    expect(list.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-0`);

    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(list.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-1`);

    fireEvent.keyDown(list, { key: 'Enter' });

    expect(onChange).toHaveBeenCalledWith('go');
    expect(trigger.textContent).toContain('Go');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('выбирает опцию мышью', () => {
    const onChange = vi.fn();
    render(<Select label="Язык" options={options} onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText('Go'));

    expect(onChange).toHaveBeenCalledWith('go');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger.textContent).toContain('Go');
  });

  it('возвращает фокус на триггер после выбора мышью', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole('listbox'));

    fireEvent.click(screen.getByRole('option', { name: 'Go' }));

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('уступает aria-label видимому label', () => {
    render(<Select label="Язык" aria-label="Скрытая подпись" options={options} />);

    expect(screen.getByRole('button', { name: 'Язык' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Скрытая подпись' })).toBeNull();
  });

  it('помечает обязательный Select через aria-required, нативно submit он не блокирует', () => {
    render(
      <form>
        <Select name="lang" label="Язык" required options={options} />
      </form>
    );
    const form = document.querySelector('form') as HTMLFormElement;
    const hidden = document.querySelector<HTMLInputElement>('input[type="hidden"]');

    expect(screen.getByRole('button', { name: 'Язык' }).getAttribute('aria-required')).toBe('true');
    expect(hidden?.willValidate).toBe(false);
    expect(form.checkValidity()).toBe(true);
  });
});
