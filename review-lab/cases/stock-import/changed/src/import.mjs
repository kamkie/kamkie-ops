import { parseLine } from './line.mjs';

export async function importStock(stock, lines) {
  let count = 0;
  for await (const text of lines) {
    const { code, quantity } = parseLine(text, count + 1);
    stock.set(code, (stock.get(code) ?? 0) + quantity);
    count++;
  }
  return count;
}
