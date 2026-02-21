import pino from 'pino';
import pinoHttp from 'pino-http';

import { env } from './env';

export const logger = pino({
  name: 'trust-node-api',
  level: env.logging.level,
  base: undefined,
});

export const httpLogger = pinoHttp({
  logger,
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) {
      return 'error';
    }
    if (res.statusCode >= 400) {
      return 'warn';
    }
    return 'info';
  },
});
