export function readSettings(env) {
  return {
    timeoutSeconds: Number.parseInt(env.DELIVERY_TIMEOUT_SECONDS ?? '30', 10),
  };
}
