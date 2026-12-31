export function readSettings(env) {
  return {
    timeoutMs: Math.round(Number(env.DELIVERY_TIMEOUT_SECONDS ?? '30') * 1000),
  };
}
