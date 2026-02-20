import { env } from "../../apps/config/env";

export function buildCoreIndexPayload() {
  return {
    service: "trust-node-api",
    apiVersion: env.apiVersion,
    supportedApiVersions: env.supportedApiVersions,
    status: "running"
  };
}
