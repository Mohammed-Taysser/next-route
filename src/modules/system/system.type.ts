export type HealthPayload = {
  status: 'ok';
  service: string;
  timestamp: string;
};

export type ReadyPayload = {
  status: 'ready';
  checks: {
    app: 'up';
  };
  timestamp: string;
};
