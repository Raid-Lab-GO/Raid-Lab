import { describe, expect, it } from 'vitest';
import { parseCsvRows } from './csv';

describe('parseCsvRows', () => {
  it('splits plain rows and drops blank lines', () => {
    expect(parseCsvRows('a,b\n1,2\n\n3,4\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
      ['3', '4'],
    ]);
  });

  it('handles quotes, doubled quotes, commas and line breaks inside quotes', () => {
    expect(parseCsvRows('"x, y","say ""hi""","two\nlines"')).toEqual([['x, y', 'say "hi"', 'two\nlines']]);
  });

  it('strips a UTF-8 BOM and CRLF endings, and keeps empty trailing cells', () => {
    expect(parseCsvRows('﻿a,b,c\r\n1,,\r\n')).toEqual([
      ['a', 'b', 'c'],
      ['1', '', ''],
    ]);
  });

  it('keeps a last row without a newline', () => {
    expect(parseCsvRows('a\nb')).toEqual([['a'], ['b']]);
  });
});
