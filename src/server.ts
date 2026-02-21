import { createServer } from 'node:http';

import { Server } from 'socket.io';

import app from './app';
import { env } from './apps/env';
import { logger } from './apps/logger';

const httpServer = createServer(app);

const io = new Server(httpServer, {
  path: '/socket.io',
  cors: {
    origin: env.api.corsOrigins.length === 0 ? true : env.api.corsOrigins,
    credentials: true,
  },
});

io.on('connection', (socket) => {
  socket.emit('system.connected', {
    message: 'Connected to Trust Delivery realtime gateway',
    socketId: socket.id,
    timestamp: new Date().toISOString(),
  });

  logger.info({ socketId: socket.id }, 'Socket connected');

  socket.on('disconnect', (reason) => {
    logger.info({ socketId: socket.id, reason }, 'Socket disconnected');
  });
});

httpServer.listen(env.runtime.port, () => {
  logger.info(
    {
      port: env.runtime.port,
      apiBasePath: `${env.api.prefix}/${env.api.version}`,
      stage: env.runtime.appStage,
    },
    'Trust Node API started'
  );
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Shutdown signal received');

  httpServer.close((error) => {
    if (error) {
      logger.error({ error }, 'Error while closing HTTP server');
      process.exit(1);
    }

    logger.info('HTTP server closed');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
