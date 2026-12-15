import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { tokenizeCode, useHighlightedCode } from './highlight';

const kinds = (code: string, language: string) =>
  tokenizeCode(code, language)
    .flat()
    .map((token) => token.kind);

const texts = (code: string, language: string) =>
  tokenizeCode(code, language)
    .flat()
    .map((token) => token.text);

describe('tokenizeCode', () => {
  it('нормализует алиасы языков и отдаёт неизвестный язык как plain', () => {
    expect(tokenizeCode('const x = 1', 'text')).toEqual([
      [{ text: 'const x = 1', kind: 'plain' }],
    ]);
    expect(kinds('const x = 1', 'typescript')).toEqual(kinds('const x = 1', 'ts'));
    expect(kinds('echo "hi"', 'shell')).toEqual(kinds('echo "hi"', 'bash'));
    expect(kinds('\x1b[32mok\x1b[0m', 'console')).toEqual(kinds('\x1b[32mok\x1b[0m', 'ansi'));
  });

  it('ставит комментарии и строки выше ключевых слов, чисел и функций', () => {
    expect(texts('// const x = 1', 'js')).toEqual(['// const x = 1']);
    expect(kinds('// const x = 1', 'js')).toEqual(['comment']);

    expect(texts('"const 42"', 'js')).toEqual(['"const 42"']);
    expect(kinds('"const 42"', 'js')).toEqual(['string']);

    expect(kinds('function run() {}', 'ts')).toEqual([
      'keyword',
      'plain',
      'function',
      'plain',
    ]);
    expect(kinds('const x = true', 'ts')).toEqual(['keyword', 'plain', 'number']);
    expect(kinds('const x = 0xFF', 'ts')).toEqual(['keyword', 'plain', 'number']);
  });

  it('разбивает многострочные токены по строкам, сохраняя вид', () => {
    const block = tokenizeCode('/* a\nb */ x', 'js');
    expect(block.map((line) => line.map((token) => token.kind))).toEqual([
      ['comment'],
      ['comment', 'plain'],
    ]);

    const template = tokenizeCode('const s = `a\nb`', 'ts');
    expect(template.map((line) => line.map((token) => token.kind))).toEqual([
      ['keyword', 'plain', 'string'],
      ['string'],
    ]);
    expect(template[1]?.[0]?.text).toBe('b`');
  });

  it('различает теги и атрибуты JSX', () => {
    expect(kinds('<Button label="x">text</Button>', 'tsx')).toEqual([
      'tag',
      'plain',
      'attr',
      'plain',
      'string',
      'plain',
      'tag',
      'plain',
    ]);
  });

  it('ставит ключи JSON выше обычных строк', () => {
    const tokens = tokenizeCode('{"key": "val", "n": -1, "ok": true}', 'json')
      .flat()
      .filter((token) => token.kind !== 'plain');

    expect(tokens).toEqual([
      { text: '"key"', kind: 'key' },
      { text: '"val"', kind: 'string' },
      { text: '"n"', kind: 'key' },
      { text: '-1', kind: 'number' },
      { text: '"ok"', kind: 'key' },
      { text: 'true', kind: 'number' },
    ]);
  });

  it('подсвечивает CSS-свойства, функции и значения', () => {
    expect(tokenizeCode('color: #fff;', 'css')).toEqual([
      [
        { text: 'color', kind: 'property' },
        { text: ': ', kind: 'plain' },
        { text: '#fff', kind: 'number' },
        { text: ';', kind: 'plain' },
      ],
    ]);

    const tokens = tokenizeCode('@media font-size: 12px; transform: scale(1)', 'css')
      .flat()
      .filter((token) => token.kind !== 'plain');
    expect(tokens).toEqual([
      { text: '@media', kind: 'keyword' },
      { text: 'font-size', kind: 'property' },
      { text: '12px', kind: 'number' },
      { text: 'transform', kind: 'property' },
      { text: 'scale', kind: 'function' },
      { text: '1', kind: 'number' },
    ]);
  });

  it('различает комментарии, теги, атрибуты и строки HTML', () => {
    const tokens = tokenizeCode('<!-- <div> --><div class="x">', 'html')
      .flat()
      .filter((token) => token.kind !== 'plain');

    expect(tokens).toEqual([
      { text: '<!-- <div> -->', kind: 'comment' },
      { text: '<div', kind: 'tag' },
      { text: 'class', kind: 'attr' },
      { text: '"x"', kind: 'string' },
    ]);
  });

  it('ставит комментарии и строки bash выше ключевых слов и переменных', () => {
    expect(texts('# echo 1', 'bash')).toEqual(['# echo 1']);
    expect(kinds('# echo 1', 'bash')).toEqual(['comment']);
    expect(texts('"echo"', 'bash')).toEqual(['"echo"']);
    expect(kinds('"echo"', 'bash')).toEqual(['string']);

    const tokens = tokenizeCode('echo ${HOME} $USER 42', 'bash')
      .flat()
      .filter((token) => token.kind !== 'plain');
    expect(tokens).toEqual([
      { text: 'echo', kind: 'keyword' },
      { text: '${HOME}', kind: 'property' },
      { text: '$USER', kind: 'property' },
      { text: '42', kind: 'number' },
    ]);
  });

  it('переводит коды ANSI в роли токенов и сбрасывает цвет', () => {
    expect(texts('\x1b[31mred\x1b[0m plain', 'ansi')).toEqual(['red', ' plain']);
    expect(kinds('\x1b[31mred\x1b[0m plain', 'ansi')).toEqual(['keyword', 'plain']);
    expect(kinds('\x1b[1;31mbold', 'ansi')).toEqual(['keyword']);
    expect(kinds('\x1b[39mplain', 'ansi')).toEqual(['plain']);
    expect(kinds('\x1b[32mgreen', 'ansi')).toEqual(['string']);
    expect(kinds('\x1b[92mbright', 'ansi')).toEqual(['string']);
    expect(kinds('\x1b[33myellow', 'ansi')).toEqual(['number']);
    expect(kinds('\x1b[93mbright', 'ansi')).toEqual(['number']);
    expect(kinds('\x1b[34mblue', 'ansi')).toEqual(['property']);
    expect(kinds('\x1b[94mbright', 'ansi')).toEqual(['property']);
    expect(kinds('\x1b[36mcyan', 'ansi')).toEqual(['attr']);
    expect(kinds('\x1b[96mbright', 'ansi')).toEqual(['attr']);
    expect(kinds('\x1b[30mgray', 'ansi')).toEqual(['comment']);
    expect(kinds('\x1b[90mbright', 'ansi')).toEqual(['comment']);
    expect(kinds('\x1b[35mmagenta', 'ansi')).toEqual(['keyword']);
    expect(kinds('\x1b[95mbright', 'ansi')).toEqual(['keyword']);
  });

  it('держит цвет ANSI на нескольких строках и убирает завершающий перевод строки', () => {
    const lines = tokenizeCode('\x1b[31mred\nblue\x1b[0m', 'ansi');
    expect(lines.map((line) => line.map((token) => token.kind))).toEqual([
      ['keyword'],
      ['keyword'],
    ]);
    expect(lines.map((line) => line.map((token) => token.text))).toEqual([['red'], ['blue']]);

    expect(tokenizeCode('\x1b[32mok\x1b[0m\n', 'ansi')).toEqual([
      [{ text: 'ok', kind: 'string' }],
    ]);
  });

  it('сохраняет пустые строки и убирает один завершающий перевод строки', () => {
    expect(tokenizeCode('', 'text')).toEqual([[]]);
    expect(tokenizeCode('a\n', 'text')).toEqual([[{ text: 'a', kind: 'plain' }]]);
    expect(tokenizeCode('a\n\n', 'text')).toEqual([
      [{ text: 'a', kind: 'plain' }],
      [],
    ]);
    expect(tokenizeCode('a\nb', 'text')).toEqual([
      [{ text: 'a', kind: 'plain' }],
      [{ text: 'b', kind: 'plain' }],
    ]);
    expect(tokenizeCode('a\r\nb\r', 'text')).toEqual([
      [{ text: 'a', kind: 'plain' }],
      [{ text: 'b', kind: 'plain' }],
    ]);
  });
});

describe('useHighlightedCode', () => {
  it('пересчитывает токены только при смене кода или языка', () => {
    const { result, rerender } = renderHook(
      ({ code, language }: { code: string; language: string }) =>
        useHighlightedCode(code, language),
      { initialProps: { code: 'const a = 1', language: 'ts' } }
    );
    const first = result.current;

    rerender({ code: 'const a = 1', language: 'ts' });
    expect(result.current).toBe(first);

    rerender({ code: 'let a = 1', language: 'ts' });
    expect(result.current).not.toBe(first);
  });
});
