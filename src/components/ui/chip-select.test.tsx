import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ChipSelect } from './chip-select';

const options = [
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
];

describe('ChipSelect', () => {
  it('adds and removes options', () => {
    const onChange = vi.fn();
    render(<ChipSelect label="Направления" options={options} value={['go']} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Java' }));
    expect(onChange).toHaveBeenCalledWith(['go', 'java']);

    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('marks the selected options as pressed and labels the group', () => {
    render(<ChipSelect label="Направления" options={options} value={['go']} onChange={() => {}} />);

    expect(screen.getByRole('button', { name: 'Go' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Java' }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('group').getAttribute('aria-labelledby')).not.toBeNull();
  });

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
