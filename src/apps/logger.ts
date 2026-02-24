import type { ServerResponse } from 'node:http';
import pino from 'pino';
import pinoHttp from 'pino-http';

import { env } from './env';

export const logger = pino({
  name: 'next-route-api',
  level: env.logging.level,
  base: undefined,
});

export const httpLogger = pinoHttp({
  logger,
  customLogLevel: (_req, res, err) => {
    if ((res as ServerResponse & { __errorLogged?: boolean }).__errorLogged === true) {
      return 'silent';
    }

    if (err || res.statusCode >= 500) {
      return 'error';
    }
    if (res.statusCode >= 400) {
      return 'warn';
    }
    return 'info';
  },
});
