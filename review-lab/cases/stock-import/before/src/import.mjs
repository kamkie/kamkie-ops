import { parseLine } from './line.mjs';

export async function importStock(stock, lines) {
  const texts = [];
  for await (const text of lines) texts.push(text);

  const rows = texts.map((text, index) => parseLine(text, index + 1));
  for (const { code, quantity } of rows) {
    stock.set(code, (stock.get(code) ?? 0) + quantity);
  }
  return rows.length;
}
