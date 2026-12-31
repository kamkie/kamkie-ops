export function dueDeliveries(deliveries, settings, now) {
  const wait = settings.timeoutSeconds * 1000;
  return deliveries.filter(
    (delivery) => !delivery.answered && delivery.lastAttemptAt + wait <= now,
  );
}
