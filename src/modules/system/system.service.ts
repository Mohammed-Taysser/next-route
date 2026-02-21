import { env } from '../../apps/env';

export function buildHealthPayload() {
  return {
    status: 'ok',
    service: 'trust-node-api',
    stage: env.runtime.appStage,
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
