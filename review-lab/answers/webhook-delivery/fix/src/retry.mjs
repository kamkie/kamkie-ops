export function dueDeliveries(deliveries, settings, now) {
  return deliveries.filter(
    (delivery) => !delivery.answered && delivery.lastAttemptAt + settings.timeoutMs <= now,
  );
}
