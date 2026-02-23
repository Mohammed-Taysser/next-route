import type { HealthPayload, ReadyPayload } from './system.type';

export function buildHealthPayload(): HealthPayload {
  return {
    status: 'ok',
    service: 'next-route-api',
    timestamp: new Date().toISOString(),
  };
}

export function buildReadyPayload(): ReadyPayload {
  return {
    status: 'ready',
    checks: {
      app: 'up',
    },
    timestamp: new Date().toISOString(),
  };
}
