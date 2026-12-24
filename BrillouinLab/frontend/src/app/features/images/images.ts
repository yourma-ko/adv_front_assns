export interface ImageRecord {
  readonly id: number;
  readonly file: string;
  readonly plate: string;
  readonly well: string;
  readonly replicate: number;
  readonly compound: string;
  readonly concentration: number;
}

export type Order = 'source' | 'ascending' | 'descending';

// BBBC021 has one record per line. A compound can contain a quoted comma.
function fields(line: string): string[] {
  const values: string[] = [];
  const token = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
  do {
    const match = token.exec(line);
    if (!match) throw new Error('Invalid BBBC021 field');
    values.push(match[1]?.replaceAll('""', '"') ?? match[2]);
    if (!match[3]) return values;
  } while (token.lastIndex <= line.length);
  throw new Error('Incomplete BBBC021 record');
}

export function parseImages(csv: string): ImageRecord[] {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const columns = fields(header);
  const indices = ['Image_FileName_DAPI', 'Image_Metadata_Plate_DAPI', 'Image_Metadata_Well_DAPI',
    'Replicate', 'Image_Metadata_Compound', 'Image_Metadata_Concentration'].map(name => columns.indexOf(name));
  if (indices.includes(-1)) throw new Error('Missing BBBC021 column');
  return lines.map((line, index) => {
    const cells = fields(line);
    const [file, plate, well, replicate, compound, concentration] = indices.map(i => cells[i]);
    if (cells.length !== columns.length || !file || !compound || !replicate || !concentration ||
        !Number.isFinite(+concentration) || !Number.isInteger(+replicate)) {
      throw new Error('Invalid BBBC021 record ' + (index + 1));
    }
    // ImageNumber repeats between tables. Keep the original record number across sorts.
    return { id: index + 1, file, plate, well, replicate: +replicate, compound, concentration: +concentration };
  });
}

export function filterImages(data: readonly ImageRecord[], query: string, replicate: number, order: Order) {
  const term = query.trim().toLowerCase();
  const rows = data.filter(row => (!replicate || row.replicate === replicate) &&
    (!term || row.compound.toLowerCase().includes(term) || row.plate.toLowerCase().includes(term) ||
      row.well.toLowerCase().includes(term)));
  if (order !== 'source') {
    const direction = order === 'ascending' ? 1 : -1;
    rows.sort((a, b) => direction * (a.concentration - b.concentration));
  }
  return rows;
}

export const rowHeight = 40;
export const viewportRows = 10;
const buffer = 4;

export function visibleRows(rows: readonly ImageRecord[], first: number) {
  const start = Math.max(0, first - buffer);
  const end = Math.min(rows.length, first + viewportRows + buffer + 1);
  return {
    total: rows.length, rows: rows.slice(start, end),
    above: start * rowHeight, below: (rows.length - end) * rowHeight
  };
}
