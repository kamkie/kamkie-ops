# Room bookings

A booking has a `from` and a `to` day. Both days belong to it. Days are valid `YYYY-MM-DD` dates between 1000 and 9998, and `from` is never after `to`. The booking form checks this.

`isBooked(booking, day)` tells whether the room is taken on a day. `overlaps(a, b)` tells whether two bookings share a day.

Run the checks with `npm test`.
