/** @param {{day: string, count?: number}} row */
export function label(row) {
  return row.day + ': ' + (row.count ?? 'pending')
}
