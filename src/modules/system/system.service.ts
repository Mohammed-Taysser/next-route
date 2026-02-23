export function buildHealthPayload() {
  return {
    status: 'ok',
    service: 'next-route-api',
    timestamp: new Date().toISOString(),
  };
}

export function buildReadyPayload() {
  return {
    status: 'ready',
    checks: {
      app: 'up',
    },
    timestamp: new Date().toISOString(),
  };
}
