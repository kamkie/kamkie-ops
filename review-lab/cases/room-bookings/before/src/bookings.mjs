export function isBooked(booking, day) {
  return booking.from <= day && day <= booking.to;
}

export function overlaps(a, b) {
  return a.from <= b.to && b.from <= a.to;
}
