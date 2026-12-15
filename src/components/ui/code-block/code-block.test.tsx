import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CodeBlockContent, type CodeBlockLine } from './code-block';

describe('CodeBlockContent', () => {
  it('подсвечивает строки и нумерует их с startLine', () => {
    render(
      <CodeBlockContent language="ts" lineNumbers startLine={3}>
        {'const a = 1;\nlet b = 2;'}
      </CodeBlockContent>
    );

    const group = screen.getByRole('group', { name: 'Код: ts' });
    const lines = group.querySelectorAll('[data-slot="code-block-line"]');
    expect(lines).toHaveLength(2);
    expect(lines[0]?.textContent).toContain('3');
    expect(lines[0]?.textContent).toContain('const a = 1;');
    expect(lines[1]?.textContent).toContain('4');
    expect(lines[1]?.textContent).toContain('let b = 2;');

    const keywords = Array.from(group.querySelectorAll('.text-accent-text')).map(
      (node) => node.textContent
    );
    expect(keywords).toEqual(['const', 'let']);
  });

  it('рисует маркеры добавленных и удалённых строк', () => {
    const lines: CodeBlockLine[] = [
      { code: 'old', variant: 'removed' },
      { code: 'new', variant: 'added' },
    ];

    render(<CodeBlockContent language="text">{lines}</CodeBlockContent>);

    const group = screen.getByRole('group', { name: 'Код' });
    expect(group.querySelectorAll('[data-slot="code-block-line"]')).toHaveLength(2);
    expect(group.textContent).toContain('−old');
    expect(group.textContent).toContain('+new');
  });

  it('применяет wrap и метку группы из props', () => {
    render(
      <CodeBlockContent language="bash" wrap ariaLabel="Консоль">
        {'npm run dev'}
      </CodeBlockContent>
    );

    expect(screen.getByRole('group', { name: 'Консоль' })).toBeTruthy();
    expect(document.querySelector('[data-slot="code-block-pre"]')?.className).toContain(
      'whitespace-pre-wrap'
    );
  });
});
