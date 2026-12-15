import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileUpload } from './file-upload';

const DEFAULT_LABEL = 'Нажмите для загрузки или перетащите';

function fileInput() {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error('Поле выбора файла не найдено');
  return input;
}

function zone() {
  const label = fileInput().labels?.[0];
  if (!label) throw new Error('Зона загрузки не найдена');
  return label;
}

function pick(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  fireEvent.change(input);
}

function drop(target: HTMLElement, files: File[]) {
  return fireEvent.drop(target, { dataTransfer: { files } });
}

describe('FileUpload', () => {
  it('показывает фразу по умолчанию и форматы из accept', () => {
    render(<FileUpload accept=".pdf,.docx,.png" onFiles={() => {}} />);

    expect(screen.getByText(DEFAULT_LABEL)).toBeTruthy();
    expect(screen.getByText('PDF, DOCX, PNG')).toBeTruthy();
  });

  it('выводит «Любые файлы», когда accept не задан', () => {
    render(<FileUpload onFiles={() => {}} />);

    expect(screen.getByText('Любые файлы')).toBeTruthy();
  });

  it('переводит MIME-типы и дописывает maxSize к форматам', () => {
    render(
      <FileUpload
        accept="application/pdf,image/png,image/jpeg"
        maxSize={10 * 1024 * 1024}
        onFiles={() => {}}
      />
    );

    expect(screen.getByText('PDF, PNG, JPG · до 10 МБ')).toBeTruthy();
  });

  it('позволяет переопределить строку форматов', () => {
    render(<FileUpload accept=".pdf,.docx" formats="Только документы" onFiles={() => {}} />);

    expect(screen.getByText('Только документы')).toBeTruthy();
    expect(screen.queryByText('PDF, DOCX')).toBeNull();
  });

  it('отдаёт выбранные файлы из нативного input', () => {
    const onFiles = vi.fn();
    render(<FileUpload onFiles={onFiles} />);

    const file = new File(['данные'], 'отчёт.pdf', { type: 'application/pdf' });
    pick(fileInput(), [file]);

    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it('связывает зону с полем как нативный label', () => {
    const { unmount } = render(<FileUpload onFiles={() => {}} />);

    expect(Array.from(fileInput().labels ?? [])).toEqual([zone()]);
    expect(screen.getByLabelText(DEFAULT_LABEL)).toBe(fileInput());

    unmount();
    render(<FileUpload label="Резюме" onFiles={() => {}} />);

    expect(Array.from(fileInput().labels ?? [])).toEqual([zone()]);
    expect(screen.getByLabelText('Резюме')).toBe(fileInput());
  });

  it('оставляет единственным доступным контролом нативный input', () => {
    render(<FileUpload onFiles={() => {}} />);
    const input = fileInput();

    expect(document.querySelectorAll('input[type="file"]')).toHaveLength(1);
    expect(document.querySelectorAll('label')).toHaveLength(1);
    expect(document.querySelectorAll('[role="button"]')).toHaveLength(0);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(input.getAttribute('aria-hidden')).toBeNull();
    expect(input.hasAttribute('tabindex')).toBe(false);
  });

  it('открывает выбор файла кликом по зоне', () => {
    render(<FileUpload onFiles={() => {}} />);
    const clicks = vi.fn();
    fileInput().addEventListener('click', clicks);

    zone().click();

    expect(clicks).toHaveBeenCalledTimes(1);
  });

  it('не открывает выбор файла в disabled', () => {
    render(<FileUpload disabled onFiles={() => {}} />);
    const clicks = vi.fn();
    fileInput().addEventListener('click', clicks);

    zone().click();

    expect(clicks).not.toHaveBeenCalled();
  });

  it('показывает тип для wildcard MIME вместо «*»', () => {
    render(<FileUpload accept="image/*" onFiles={() => {}} />);

    expect(screen.getByText('Image')).toBeTruthy();
    expect(screen.queryByText('*')).toBeNull();
  });

  it('прокидывает accept и multiple в input', () => {
    render(<FileUpload accept="image/*" multiple onFiles={() => {}} />);
    const input = fileInput();

    expect(input.getAttribute('accept')).toBe('image/*');
    expect(input.hasAttribute('multiple')).toBe(true);
  });

  it('не принимает drop файла с неподходящим типом', () => {
    const onFiles = vi.fn();
    render(<FileUpload accept="image/*" onFiles={onFiles} />);

    drop(zone(), [new File(['x'], 'note.txt', { type: 'text/plain' })]);

    expect(onFiles).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toContain('note.txt');
  });

  it.each([
    ['image/*', new File(['x'], 'pic.png', { type: 'image/png' })],
    ['.pdf', new File(['x'], 'отчёт.pdf', { type: 'application/pdf' })],
    ['.pdf, image/*', new File(['x'], 'pic.webp', { type: 'image/webp' })],
  ])('принимает drop файла по accept %s', (accept, file) => {
    const onFiles = vi.fn();
    render(<FileUpload accept={accept} onFiles={onFiles} />);

    drop(zone(), [file]);

    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it('берёт первый файл, когда multiple выключен', () => {
    const onFiles = vi.fn();
    render(<FileUpload onFiles={onFiles} />);

    const first = new File(['a'], 'a.txt');
    const second = new File(['b'], 'b.txt');
    drop(zone(), [first, second]);

    expect(onFiles).toHaveBeenCalledWith([first]);
  });

  it('помечает зону data-dragging и сбрасывает её при drop', () => {
    const onFiles = vi.fn();
    render(<FileUpload onFiles={onFiles} />);
    const target = zone();
    const file = new File(['a'], 'a.txt');

    fireEvent.dragOver(target, { dataTransfer: { files: [file] } });
    expect(target.getAttribute('data-dragging')).toBe('true');

    drop(target, [file]);
    expect(target.hasAttribute('data-dragging')).toBe(false);
    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it('фильтрует файлы по maxSize и показывает ошибку', () => {
    const onFiles = vi.fn();
    render(<FileUpload maxSize={10} onFiles={onFiles} />);

    pick(fileInput(), [new File(['001234567890'], 'большой.txt')]);

    expect(onFiles).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toContain('большой.txt');
  });

  it('отдаёт подходящие файлы, когда часть превышает maxSize', () => {
    const onFiles = vi.fn();
    render(<FileUpload maxSize={10} multiple onFiles={onFiles} />);

    const small = new File(['ok'], 'маленький.txt');
    pick(fileInput(), [small, new File(['001234567890'], 'большой.txt')]);

    expect(onFiles).toHaveBeenCalledWith([small]);
    expect(screen.getByRole('alert').textContent).toContain('большой.txt');
  });

  it('игнорирует drop в disabled', () => {
    const onFiles = vi.fn();
    render(<FileUpload disabled onFiles={onFiles} />);
    const target = zone();

    expect(
      fireEvent.dragOver(target, { dataTransfer: { files: [new File(['a'], 'a.txt')] } })
    ).toBe(false);
    expect(drop(target, [new File(['a'], 'a.txt')])).toBe(false);

    expect(target.hasAttribute('data-dragging')).toBe(false);
    expect(onFiles).not.toHaveBeenCalled();
  });

  it('прокидывает name в нативное поле', () => {
    render(<FileUpload name="resume" onFiles={() => {}} />);

    expect(fileInput().getAttribute('name')).toBe('resume');
  });

  it('перечисляет два файла с одинаковым именем и удаляет нужный', () => {
    const onRemove = vi.fn();
    const first = new File(['a'], 'report.pdf', { type: 'application/pdf' });
    const second = new File(['bbb'], 'report.pdf', { type: 'application/pdf' });
    render(<FileUpload value={[first, second]} onFiles={() => {}} onRemove={onRemove} />);

    expect(screen.getAllByText('report.pdf')).toHaveLength(2);

    const removeButtons = screen.getAllByRole('button', { name: 'Удалить report.pdf' });
    const secondButton = removeButtons[1];
    if (!secondButton) throw new Error('Второй файл не отрисован');
    fireEvent.click(secondButton);

    expect(onRemove).toHaveBeenCalledWith(second);
  });

  it('пересоздаёт элемент, когда файл заменяют одноимённым другого размера', () => {
    const first = new File(['a'], 'report.pdf', { type: 'application/pdf' });
    const replacement = new File(['bbb'], 'report.pdf', { type: 'application/pdf' });
    const { rerender } = render(<FileUpload value={[first]} onFiles={() => {}} />);
    const before = screen.getByText('report.pdf');

    rerender(<FileUpload value={[replacement]} onFiles={() => {}} />);

    expect(screen.getByText('report.pdf')).not.toBe(before);
  });

  it('удаляет выбранный файл через onRemove', () => {
    const onRemove = vi.fn();
    const file = new File(['a'], 'a.txt');
    render(<FileUpload value={[file]} onFiles={() => {}} onRemove={onRemove} />);

    fireEvent.click(screen.getByRole('button', { name: 'Удалить a.txt' }));

    expect(onRemove).toHaveBeenCalledWith(file);
  });
});
