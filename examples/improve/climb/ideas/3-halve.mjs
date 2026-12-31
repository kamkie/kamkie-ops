// Find a date in a sorted list. Returns its position, or -1.
export function find(dates, wanted, compare) {
  let low = 0
  let high = dates.length - 1
  while (low <= high) {
    const middle = (low + high) >> 1
    const order = compare(dates[middle], wanted)
    if (order === 0) return middle
    if (order < 0) low = middle + 1
    else high = middle - 1
  }
  return -1
}
