import { describe, expect, it } from 'vitest';
import { matchesAccept } from './file-accept';

const file = (name: string, type = '') => new File([], name, { type });

describe('matchesAccept', () => {
  it('accepts everything when accept is missing or empty', () => {
    expect(matchesAccept(file('archive.zip', 'application/zip'))).toBe(true);
    expect(matchesAccept(file('archive.zip', 'application/zip'), '')).toBe(true);
  });

  it('accepts by extension', () => {
    expect(matchesAccept(file('report.pdf', 'application/pdf'), '.pdf')).toBe(true);
    expect(matchesAccept(file('REPORT.PDF', 'application/pdf'), '.pdf')).toBe(true);
    expect(matchesAccept(file('report.pdf', 'application/pdf'), '.PDF')).toBe(true);
  });

  it('accepts by exact MIME', () => {
    expect(matchesAccept(file('photo.png', 'image/png'), 'image/png')).toBe(true);
  });

  it('accepts by wildcard MIME', () => {
    expect(matchesAccept(file('photo.png', 'image/png'), 'image/*')).toBe(true);
    expect(matchesAccept(file('photo.png', 'image/png'), 'IMAGE/*')).toBe(true);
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
