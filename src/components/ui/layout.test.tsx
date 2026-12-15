import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Grid } from './grid';
import { Stack } from './stack';

describe('Stack', () => {
  it('renders direction, alignment and justify classes', () => {
    render(
      <Stack direction="row" align="center" justify="between">
        <span>Первый</span>
        <span>Второй</span>
      </Stack>
    );

    const stack = screen.getByText('Первый').parentElement;
    expect(stack?.getAttribute('data-direction')).toBe('row');
    expect(stack?.getAttribute('data-align')).toBe('center');
    expect(stack?.getAttribute('data-justify')).toBe('between');
    expect(stack?.classList.contains('flex-row')).toBe(true);
    expect(stack?.classList.contains('items-center')).toBe(true);
    expect(stack?.classList.contains('justify-between')).toBe(true);
  });

  it('maps gap to a spacing utility token', () => {
    render(<Stack gap="6">Содержимое</Stack>);

    const stack = screen.getByText('Содержимое');
    expect(stack.classList.contains('gap-6')).toBe(true);
  });

  it('turns gap none into zero', () => {
    render(<Stack gap="none">Содержимое</Stack>);

    expect(screen.getByText('Содержимое').classList.contains('gap-0')).toBe(true);
  });

  it('changes the rendered tag', () => {
    const { container } = render(
      <Stack as="ul">
        <li>Пункт</li>
      </Stack>
    );

    expect(screen.getByRole('list').tagName).toBe('UL');
    expect(container.querySelector('ul')).toBeTruthy();
  });
});

describe('Grid', () => {
  it('sets columns and gap as utility classes', () => {
    render(
      <Grid columns={3} gap="2">
        Содержимое
      </Grid>
    );

    const grid = screen.getByText('Содержимое');
    expect(grid.classList.contains('grid')).toBe(true);
    expect(grid.classList.contains('grid-cols-3')).toBe(true);
    expect(grid.classList.contains('gap-2')).toBe(true);
    expect(grid.hasAttribute('data-min-item-width')).toBe(false);
  });

  it('switches to auto-fill when minItemWidth is set', () => {
    render(<Grid minItemWidth="m">Содержимое</Grid>);

    const grid = screen.getByText('Содержимое');
    expect(grid.getAttribute('data-min-item-width')).toBe('m');
    expect(grid.className).toContain('auto-fill');
    expect(grid.className).toContain('240px');
  });

  it('renders all children', () => {
    render(
      <Grid columns={2}>
        <span>Первый</span>
        <span>Второй</span>
      </Grid>
    );

    expect(screen.getByText('Первый')).toBeTruthy();
    expect(screen.getByText('Второй')).toBeTruthy();
  });
});
