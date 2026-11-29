import { describe, expect, it } from 'vitest';
import { matchesAccept, partitionFiles } from './file-accept';

const file = (name: string, type = '') => new File([], name, { type });

describe('matchesAccept', () => {
  it('accepts everything when accept is missing or empty', () => {
    expect(matchesAccept(file('archive.zip', 'application/zip'))).toBe(true);
    expect(matchesAccept(file('archive.zip', 'application/zip'), '')).toBe(true);
  });

  it('accepts any file for the */* token, including a file without a type', () => {
    expect(matchesAccept(file('archive.zip', 'application/zip'), '*/*')).toBe(true);
    expect(matchesAccept(file('notes', ''), '*/*')).toBe(true);
    expect(matchesAccept(file('photo.png', 'image/png'), '*/*, .pdf')).toBe(true);
  });

  it('accepts by extension', () => {
    expect(matchesAccept(file('report.pdf', 'application/pdf'), '.pdf')).toBe(true);
    expect(matchesAccept(file('REPORT.PDF', 'application/pdf'), '.pdf')).toBe(true);
    expect(matchesAccept(file('report.pdf', 'application/pdf'), '.PDF')).toBe(true);
  });

  it('accepts by exact MIME', () => {
    expect(matchesAccept(file('photo.png', 'image/png'), 'image/png')).toBe(true);
    expect(matchesAccept(file('photo.png', 'image/png'), 'IMAGE/PNG')).toBe(true);
  });

  it('accepts by wildcard MIME', () => {
    expect(matchesAccept(file('photo.png', 'image/png'), 'image/*')).toBe(true);
    expect(matchesAccept(file('photo.png', 'image/png'), 'IMAGE/*')).toBe(true);
  });

  it('does not match a wildcard MIME when the browser reports an empty type', () => {
    expect(matchesAccept(file('photo.png', ''), 'image/*')).toBe(false);
  });

  it('accepts a comma-separated list with spaces', () => {
    const accept = 'image/png, .pdf, text/csv';
    expect(matchesAccept(file('photo.png', 'image/png'), accept)).toBe(true);
    expect(matchesAccept(file('report.pdf', ''), accept)).toBe(true);
    expect(matchesAccept(file('data.csv', 'text/csv'), accept)).toBe(true);
  });

  it('rejects a wrong extension', () => {
    expect(matchesAccept(file('report.exe', 'application/octet-stream'), '.pdf')).toBe(false);
  });

  it('rejects a wrong MIME', () => {
    expect(matchesAccept(file('data.csv', 'text/csv'), 'image/png')).toBe(false);
    expect(matchesAccept(file('data.csv', 'text/csv'), 'image/*')).toBe(false);
  });

  it('rejects when every token in the list is empty', () => {
    expect(matchesAccept(file('report.pdf', 'application/pdf'), ' , , ')).toBe(false);
  });

  it('skips empty tokens in the list instead of matching everything', () => {
    expect(matchesAccept(file('archive.zip', 'application/zip'), '.pdf, , .png')).toBe(false);
    expect(matchesAccept(file('photo.png', ''), '.pdf, , .png')).toBe(true);
  });

  it('accepts by extension when the browser reports an empty file.type', () => {
    expect(matchesAccept(file('notes.md', ''), '.md')).toBe(true);
    expect(matchesAccept(file('data.csv', ''), '.csv')).toBe(true);
    expect(matchesAccept(file('data.csv', ''), 'text/csv, .csv')).toBe(true);
  });
});

describe('partitionFiles', () => {
  it('splits accepted, oversized and mistyped files', () => {
    const small = new File(['ok'], 'small.pdf', { type: 'application/pdf' });
    const big = new File(['more-than-ten'], 'big.pdf', { type: 'application/pdf' });
    const wrong = new File(['x'], 'note.txt', { type: 'text/plain' });

    const partition = partitionFiles([small, big, wrong], '.pdf', 10);

    expect(partition.accepted).toEqual([small]);
    expect(partition.oversized).toEqual([big]);
    expect(partition.mistyped).toEqual([wrong]);
  });

  it('accepts every file without accept or maxSize', () => {
    const first = new File(['a'], 'a.txt', { type: 'text/plain' });
    const second = new File(['b'], 'b.bin');

    const partition = partitionFiles([first, second]);

    expect(partition.accepted).toEqual([first, second]);
    expect(partition.oversized).toEqual([]);
    expect(partition.mistyped).toEqual([]);
  });

  it('puts an oversized file before the type check', () => {
    const big = new File(['01234567890'], 'big.txt', { type: 'text/plain' });

    const partition = partitionFiles([big], 'image/*', 10);

    expect(partition.oversized).toEqual([big]);
    expect(partition.mistyped).toEqual([]);
  });
});
