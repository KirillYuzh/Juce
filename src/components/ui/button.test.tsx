import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { cn } from '../../lib/cn';
import { Button, buttonVariants } from './button';
import { TextLink } from './text-link';

describe('Button', () => {
  it('делает недоступную ссылку некликабельной', () => {
    const onClick = vi.fn();
    render(
      <Button href="/go" disabled onClick={onClick}>
        Открыть
      </Button>
    );
    const link = screen.getByRole('link', { name: 'Открыть' });

    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');

    const allowed = fireEvent.click(link);

    expect(allowed).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('не пускает опасный href в ссылку', () => {
    const onClick = vi.fn();
    render(
      <Button href="javascript:alert(1)" onClick={onClick}>
        Открыть
      </Button>
    );

    expect(screen.queryByRole('link')).toBeNull();

    const button = screen.getByRole('button', { name: 'Открыть' });
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.hasAttribute('tabindex')).toBe(false);

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('не оставляет в tab-порядке TextLink с опасным href', () => {
    render(
      <TextLink href="javascript:alert(1)" id="safe-link" data-kind="cta" aria-label="Открыть">
        Открыть
      </TextLink>
    );

    expect(screen.queryByRole('link')).toBeNull();

    const text = screen.getByText('Открыть');
    expect(text.tagName).toBe('SPAN');
    expect(text.hasAttribute('href')).toBe(false);
    expect(text.hasAttribute('tabindex')).toBe(false);
    expect(text.hasAttribute('aria-disabled')).toBe(false);
    expect(text.getAttribute('id')).toBe('safe-link');
    expect(text.getAttribute('data-kind')).toBe('cta');
    expect(text.getAttribute('aria-label')).toBe('Открыть');
  });

  it('сохраняет относительную ссылку', () => {
    render(<Button href="/docs">Документация</Button>);

    expect(screen.getByRole('link', { name: 'Документация' }).getAttribute('href')).toBe('/docs');
  });

  it('оставляет рабочую ссылку кликабельной', () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <Button href="/go" onClick={onClick}>
        Открыть
      </Button>
    );

    fireEvent.click(screen.getByRole('link', { name: 'Открыть' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('показывает спиннер и aria-busy в состоянии loading', () => {
    render(<Button loading>Отправить</Button>);
    const button = screen.getByRole('button', { name: 'Отправить' });

    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.querySelector('[role="status"]')).toBeTruthy();
  });

  it('сохраняет цвет текста у маленькой primary-кнопки', () => {
    const classes = cn(buttonVariants({ variant: 'primary', size: 's' })).split(' ');

    expect(classes).toContain('text-primary-foreground');
    expect(classes).toContain('text-s');

    render(<Button size="s">Кнопка 32</Button>);
    const button = screen.getByRole('button', { name: 'Кнопка 32' });

    expect(button.classList.contains('text-primary-foreground')).toBe(true);
    expect(button.classList.contains('text-s')).toBe(true);
  });
});
