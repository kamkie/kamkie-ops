// Find a date in a sorted list. Returns its position, or -1.
export function find(dates, wanted, compare) {
  for (let i = 0; i < dates.length; i++) if (compare(dates[i], wanted) === 0) return i
  return -1
}
