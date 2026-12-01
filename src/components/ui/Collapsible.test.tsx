import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible';

describe('Collapsible', () => {
  it('не держит aria-controls, пока панель не смонтирована', () => {
    render(
      <Collapsible>
        <CollapsibleTrigger>Открыть</CollapsibleTrigger>
        <CollapsibleContent>Текст</CollapsibleContent>
      </Collapsible>
    );
    const trigger = screen.getByRole('button', { name: 'Открыть' });

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);

    fireEvent.click(trigger);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(screen.getByText('Текст').id);
  });

  it('сохраняет aria-controls при keepMounted', () => {
    render(
      <Collapsible keepMounted>
        <CollapsibleTrigger>Открыть</CollapsibleTrigger>
        <CollapsibleContent>Текст</CollapsibleContent>
      </Collapsible>
    );
    const trigger = screen.getByRole('button', { name: 'Открыть' });

    expect(trigger.getAttribute('aria-controls')).toBe(screen.getByText('Текст').id);
  });

  it('убирает закрытый контент из дерева доступности через hidden и inert', () => {
    render(
      <Collapsible keepMounted>
        <CollapsibleTrigger>Открыть</CollapsibleTrigger>
        <CollapsibleContent>Текст</CollapsibleContent>
      </Collapsible>
    );

    const content = screen.getByText('Текст');
    expect(content.hasAttribute('hidden')).toBe(true);
    expect(content.hasAttribute('inert')).toBe(true);
    expect(content.hasAttribute('aria-hidden')).toBe(false);
  });

  it('убирает у открытой панели hidden и меняет data-state', () => {
    render(
      <Collapsible keepMounted>
        <CollapsibleTrigger>Открыть</CollapsibleTrigger>
        <CollapsibleContent>Текст</CollapsibleContent>
      </Collapsible>
    );
    const content = screen.getByText('Текст');
    expect(content.getAttribute('data-state')).toBe('closed');

    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    expect(content.hasAttribute('hidden')).toBe(false);
    expect(content.getAttribute('data-state')).toBe('open');
  });

  it('ставит aria-атрибуты после пропсов', () => {
    render(
      <Collapsible>
        <CollapsibleTrigger aria-expanded={false} aria-controls="external">
          Открыть
        </CollapsibleTrigger>
        <CollapsibleContent>Текст</CollapsibleContent>
      </Collapsible>
    );
    const trigger = screen.getByRole('button', { name: 'Открыть' });

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
  });

  it('пробрасывает DOM-пропсы на корневой элемент', () => {
    const { container } = render(
      <Collapsible id="root-id" data-testid="root" role="group" aria-label="Раздел">
        <CollapsibleTrigger>Открыть</CollapsibleTrigger>
      </Collapsible>
    );
    const root = screen.getByTestId('root');

    expect(container.firstElementChild).toBe(root);
    expect(root.id).toBe('root-id');
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Раздел');
    expect(root.getAttribute('data-state')).toBe('closed');
  });
});
