function dayAfter(day) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function isBooked(booking, day) {
  return booking.from <= day && day < dayAfter(booking.to);
}

export function overlaps(a, b) {
  return a.from < dayAfter(b.to) && b.from < dayAfter(a.to);
}
