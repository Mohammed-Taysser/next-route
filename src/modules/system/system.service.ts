import { env } from "../../apps/config/env";

export function buildHealthPayload() {
  return {
    status: "ok",
    service: "trust-node-api",
    stage: env.appStage,
    timestamp: new Date().toISOString()
  };
}

export function buildReadyPayload() {
  return {
    status: "ready",
    checks: {
      app: "up"
    },
    timestamp: new Date().toISOString()
  };
}
