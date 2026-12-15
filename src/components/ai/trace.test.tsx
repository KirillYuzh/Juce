import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
} from './trace-collapsible';

describe('TraceCollapsible', () => {
  it('пробрасывает HTML- и aria-атрибуты на Content', () => {
    render(
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>Открыть</TraceCollapsibleTrigger>
        <TraceCollapsibleContent aria-label="Детали" data-testid="content">
          Текст
        </TraceCollapsibleContent>
      </TraceCollapsible>
    );

    const content = screen.getByTestId('content');
    expect(content.getAttribute('aria-label')).toBe('Детали');
    expect(content.getAttribute('data-state')).toBe('open');
  });
});
