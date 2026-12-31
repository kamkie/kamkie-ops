export function parseLine(text, number) {
  const match = /^([A-Z0-9-]+),([1-9][0-9]*)$/.exec(text.trim());
  if (!match) throw new Error(`Line ${number} needs a product code and a quantity`);
  return { code: match[1], quantity: Number(match[2]) };
}
