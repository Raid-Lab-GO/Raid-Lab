// Small RFC 4180 CSV reader for files the user imports (Poke Genie exports).
// No dependency: the files are a few thousand rows and parse in milliseconds.

/**
 * Splits CSV text into rows of cells. Handles quoted cells with commas,
 * doubled quotes and line breaks, CRLF line endings and a UTF-8 BOM.
 * Blank lines are dropped.
 */
export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  const endRow = () => {
    row.push(cell);
    if (row.length > 1 || row[0] !== '') rows.push(row);
    row = [];
    cell = '';
  };

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (inQuotes) {
      if (ch !== '"') {
        cell += ch;
      } else if (source[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = false;
      }
      continue;
    }
    if (ch === '"') inQuotes = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') endRow();
    else if (ch !== '\r') cell += ch;
  }
  if (cell !== '' || row.length > 0) endRow();
  return rows;
}
