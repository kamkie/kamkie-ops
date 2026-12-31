export interface Row {
  day: string
  count?: number
}

export function label(row: Row): string {
  return row.day + ': ' + (row.count ?? 'pending')
}
