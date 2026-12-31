// A small stand-in for the fictional Day Log app. Dates are YYYY-MM-DD strings.

const plainColumns = ['id', 'date', 'text'];
const columnsWithTags = [...plainColumns, 'tags'];

const quote = (value) => (/[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
const line = (values) => `${values.map(quote).join(',')}\r\n`;

function joinTags({ id, tags = [] }) {
  for (const tag of tags) {
    if (tag === '' || /\s/.test(tag)) throw new Error(`Entry ${id} has a tag that is empty or contains a space: "${tag}"`);
  }
  return tags.join(' ');
}

export function exportCsv(entries, { from, to, tags = false }) {
  const selected = entries.filter(({ date }) => date >= from && date <= to);
  const rows = selected.map((entry) => {
    const values = [entry.id, entry.date, entry.text];
    return tags ? [...values, joinTags(entry)] : values;
  });
  return [tags ? columnsWithTags : plainColumns, ...rows].map(line).join('');
}

function parseCsv(csv) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < csv.length; i += 1) {
    const character = csv[i];
    if (quoted) {
      if (character !== '"') value += character;
      else if (csv[i + 1] === '"') {
        value += '"';
        i += 1;
      } else quoted = false;
    } else if (character === '"') quoted = true;
    else if (character === ',') {
      row.push(value);
      value = '';
    } else if (character === '\r' && csv[i + 1] === '\n') {
      rows.push([...row, value]);
      row = [];
      value = '';
      i += 1;
    } else value += character;
  }
  return rows;
}

function read(csv, supported) {
  const [header = [], ...rows] = parseCsv(csv);
  if (!supported.some((columns) => columns.join() === header.join())) {
    throw new Error(`Unsupported columns: ${header.join(', ')}`);
  }
  return rows.map((values) => Object.fromEntries(header.map((column, index) => [column, values[index]])));
}

// The import in Day Log 1.x accepts exactly the three original columns.
export const importVersion1 = (csv) => read(csv, [plainColumns]);

export const importVersion2 = (csv) =>
  read(csv, [plainColumns, columnsWithTags]).map((entry) =>
    'tags' in entry ? { ...entry, tags: entry.tags === '' ? [] : entry.tags.split(' ') } : entry,
  );
