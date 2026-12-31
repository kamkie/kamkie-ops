// Find a date in a sorted list. Returns its position, or -1.
export function find(dates, target, compare) {
  for (let index = 0; index < dates.length; index++) if (compare(dates[index], target) === 0) return index
  return -1
}
