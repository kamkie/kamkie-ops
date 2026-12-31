export function report(records, first, last) {
  return records.filter(({ date }) => first <= date && date <= last).map(({ id }) => id)
}
