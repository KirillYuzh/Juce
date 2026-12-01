import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Input, Select, Textarea, ChipSelect, Checkbox } from './Fields';

describe('поля', () => {
  it('берёт placeholder как доступное имя и помечает обязательное поле', () => {
    const { container } = render(<Input placeholder="Почта" required />);
    const input = screen.getByRole('textbox', { name: 'Почта' });

    expect(input.hasAttribute('required')).toBe(true);
    expect(container.textContent).toContain('Почта*');
  });

  it('убирает звёздочку по requiredMark={false}', () => {
    const { container } = render(
      <Textarea placeholder="Сообщение" required requiredMark={false} />
    );

    expect(screen.getByRole('textbox', { name: 'Сообщение' }).hasAttribute('required')).toBe(true);
    expect(container.textContent).not.toContain('*');
  });

  it('делает placeholder плавающим по умолчанию', () => {
    const { container } = render(<Input placeholder="Команда" />);
    const input = screen.getByRole('textbox', { name: 'Команда' });

    expect(input.getAttribute('placeholder')).toBe(' ');
    expect(container.textContent).toContain('Команда');
  });

  it('сохраняет подпись, если передан label', () => {
    render(<Input label="Почта" placeholder="you@example.com" required />);

    expect(screen.getByLabelText(/Почта/).hasAttribute('required')).toBe(true);
  });

  it('связывает подсказку, ошибку и aria-invalid с полем', () => {
    const { rerender } = render(<Input label="Почта" hint="Рабочая почта" />);
    const input = screen.getByLabelText('Почта');

    expect(input.getAttribute('aria-describedby')).toBe(`${input.id}-hint`);
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    rerender(<Input label="Почта" hint="Рабочая почта" error="Нужен адрес" />);
    const invalid = screen.getByLabelText('Почта');

    expect(invalid.getAttribute('aria-invalid')).toBe('true');
    expect(invalid.getAttribute('aria-describedby')).toBe(`${invalid.id}-error`);
    expect(screen.getByRole('alert').textContent).toBe('Нужен адрес');
  });

  it('связывает ошибку с textarea', () => {
    render(<Textarea placeholder="Сообщение" error="Слишком коротко" />);
    const textarea = screen.getByRole('textbox', { name: 'Сообщение' });

    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(textarea.getAttribute('aria-describedby')).toBe(`${textarea.id}-error`);
  });
});

describe('Checkbox', () => {
  it('ставит indeterminate на DOM-узел и снимает его', () => {
    const { rerender } = render(<Checkbox label="Все" indeterminate />);
    const input = screen.getByRole('checkbox', { name: 'Все' }) as HTMLInputElement;

    expect(input.indeterminate).toBe(true);

    rerender(<Checkbox label="Все" />);
    expect(input.indeterminate).toBe(false);
  });
});

describe('ChipSelect', () => {
  const options = [
    { value: 'java', label: 'Java' },
    { value: 'go', label: 'Go' },
  ];

  it('показывает ошибку и помечает группу невалидной', () => {
    render(
      <ChipSelect
        label="Направления"
        options={options}
        value={[]}
        onChange={() => {}}
        error="Выберите направление"
      />
    );

    expect(screen.getByRole('alert').textContent).toBe('Выберите направление');
    expect(screen.getByRole('group').getAttribute('aria-invalid')).toBe('true');
  });

  it('связывает подсказку через aria-describedby и уступает её ошибке', () => {
    const { rerender } = render(
      <ChipSelect
        label="Направления"
        options={options}
        value={[]}
        onChange={() => {}}
        hint="Можно выбрать несколько"
      />
    );
    const described = document.getElementById(
      screen.getByRole('group').getAttribute('aria-describedby') ?? ''
    );

    expect(described?.textContent).toBe('Можно выбрать несколько');

    rerender(
      <ChipSelect
        label="Направления"
        options={options}
        value={[]}
        onChange={() => {}}
        hint="Можно выбрать несколько"
        error="Нужен выбор"
      />
    );
    const invalid = screen.getByRole('group');

    expect(
      document.getElementById(invalid.getAttribute('aria-describedby') ?? '')?.textContent
    ).toBe('Нужен выбор');
    expect(screen.queryByText('Можно выбрать несколько')).toBeNull();
  });

  it('рисует звёздочку обязательного поля и убирает её по requiredMark={false}', () => {
    const { container, rerender } = render(
      <ChipSelect label="Направления" options={options} value={[]} onChange={() => {}} required />
    );

    expect(container.textContent).toContain('Направления*');

    rerender(
      <ChipSelect
        label="Направления"
        options={options}
        value={[]}
        onChange={() => {}}
        required
        requiredMark={false}
      />
    );

    expect(container.textContent).not.toContain('*');
  });

  it('называет группу видимой подписью, а без неё — через aria-label', () => {
    const { rerender } = render(
      <ChipSelect label="Направления" options={options} value={[]} onChange={() => {}} />
    );
    const group = screen.getByRole('group', { name: 'Направления' });

    expect(document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.tagName).toBe(
      'LABEL'
    );

    rerender(
      <ChipSelect aria-label="Направления" options={options} value={[]} onChange={() => {}} />
    );
    const withoutLabel = screen.getByRole('group', { name: 'Направления' });

    expect(withoutLabel.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('связывает подпись с контролом по пользовательскому id', () => {
    const { container } = render(
      <ChipSelect id="stack" label="Стек" options={options} value={[]} onChange={() => {}} />
    );
    const label = container.querySelector('label');

    expect(label?.htmlFor).toBe('stack');
    expect(screen.getByRole('group', { name: 'Стек' }).id).toBe('stack');
  });
});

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

  it('не возвращает фокус на триггер при закрытии по Tab', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Tab' });

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).not.toBe(trigger);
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

  it('закрывает список по Tab, не возвращая фокус на триггер', () => {
    render(<Select label="Язык" options={options} />);
    const trigger = screen.getByRole('button', { name: 'Язык' });

    fireEvent.click(trigger);
    const list = screen.getByRole('listbox');
    fireEvent.keyDown(list, { key: 'Tab' });

    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).not.toBe(trigger);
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
