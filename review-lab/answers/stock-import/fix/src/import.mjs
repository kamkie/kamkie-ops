import { parseLine } from './line.mjs';

export async function importStock(stock, lines) {
  const added = new Map();
  let count = 0;
  for await (const text of lines) {
    const { code, quantity } = parseLine(text, count + 1);
    added.set(code, (added.get(code) ?? 0) + quantity);
    count++;
  }
  for (const [code, quantity] of added) stock.set(code, (stock.get(code) ?? 0) + quantity);
  return count;
}
