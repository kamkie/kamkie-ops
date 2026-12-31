// The date filter from the fix example, before the fix. It leaves out the last day.
export const selectEntries = (entries, { from, to }) =>
  entries.filter(({ date }) => date >= from && date < to);
