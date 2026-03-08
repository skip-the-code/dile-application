import type { Card } from './types';

/** Auto-detect delimiter by counting occurrences in the first line */
function detectDelimiter(firstLine: string): string {
  const counts: Record<string, number> = {
    ',': (firstLine.match(/,/g) ?? []).length,
    ';': (firstLine.match(/;/g) ?? []).length,
    '\t': (firstLine.match(/\t/g) ?? []).length,
    '|': (firstLine.match(/\|/g) ?? []).length,
  };
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

/** Parse a single CSV line respecting quoted fields */
function parseLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/** Try to find which columns hold Spanish and English data */
function detectColumns(
  headers: string[]
): { spanishIdx: number; englishIdx: number } | null {
  const spanishHints = ['spanish', 'español', 'espanol', 'es', 'spa', 'word', 'palabra', 'term'];
  const englishHints = ['english', 'inglés', 'ingles', 'en', 'eng', 'translation', 'traducción', 'definition'];

  let spanishIdx = -1;
  let englishIdx = -1;

  headers.forEach((h, i) => {
    const lower = h.toLowerCase().trim();
    if (spanishHints.some((hint) => lower === hint || lower.includes(hint))) spanishIdx = i;
    if (englishHints.some((hint) => lower === hint || lower.includes(hint))) englishIdx = i;
  });

  // Fallback: assume col 0 = Spanish, col 1 = English
  if ((spanishIdx === -1 || englishIdx === -1) && headers.length >= 2) {
    return { spanishIdx: 0, englishIdx: 1 };
  }
  if (spanishIdx === -1 || englishIdx === -1) return null;
  return { spanishIdx, englishIdx };
}

export function parseCSV(raw: string): Card[] | { error: string } {
  // Normalize line endings
  const lines = raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  if (lines.length === 0) {
    return { error: 'The file appears to be empty.' };
  }

  if (lines.length < 2) {
    return {
      error: 'The file needs at least one header row and one data row. Found only 1 line.',
    };
  }

  const delimiter = detectDelimiter(lines[0]);
  const firstRow = parseLine(lines[0], delimiter);

  if (firstRow.length < 2) {
    return {
      error: `Could not find two columns. Detected delimiter: "${delimiter === '\t' ? 'tab' : delimiter}". Make sure columns are separated by comma, semicolon, or tab.`,
    };
  }

  const colInfo = detectColumns(firstRow);
  if (!colInfo) {
    return {
      error: 'Could not identify Spanish and English columns. Use headers like "spanish,english" or "word,translation".',
    };
  }

  const { spanishIdx, englishIdx } = colInfo;

  // Check if first row looks like a header (non-numeric, short values)
  const firstRowLooksLikeHeader =
    firstRow.every((cell) => isNaN(Number(cell))) &&
    firstRow.some((cell) =>
      ['spanish', 'english', 'es', 'en', 'word', 'translation', 'spanish', 'inglés']
        .some((h) => cell.toLowerCase().trim().includes(h))
    );

  const dataLines = firstRowLooksLikeHeader ? lines.slice(1) : lines;

  const cards: Card[] = [];
  const errors: string[] = [];

  for (let i = 0; i < dataLines.length; i++) {
    const cols = parseLine(dataLines[i], delimiter);
    const spanish = cols[spanishIdx]?.replace(/^["']|["']$/g, '').trim();
    const english = cols[englishIdx]?.replace(/^["']|["']$/g, '').trim();

    if (spanish && english) {
      cards.push({ id: `csv-${i}`, spanish, english });
    } else if (cols.length >= 2) {
      errors.push(`Row ${i + 2}: skipped empty value`);
    }
  }

  if (cards.length === 0) {
    return {
      error: `No valid rows found. ${errors.length > 0 ? errors.slice(0, 3).join('; ') : 'Make sure each row has a Spanish word and English translation.'}`,
    };
  }

  return cards;
}
