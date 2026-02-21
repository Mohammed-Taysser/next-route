import compression from 'compression';
import cors from 'cors';
import type { RequestHandler } from 'express';
import express from 'express';
import helmet from 'helmet';

import { env } from './apps/env';
import { httpLogger } from './apps/logger';
import authRoutes from './modules/auth/auth.route';
import riderRoutes from './modules/rider/rider.route';
import operatorRoutes from './modules/operator/operator.route';
import { systemRoutes } from './modules/system/system.route';
import { apiVersionMiddleware } from './shared/middleware/apiVersion.middleware';
import { errorHandlerMiddleware } from './shared/middleware/errorHandler.middleware';
import { notFoundMiddleware } from './shared/middleware/notFound.middleware';
import { requestContextMiddleware } from './shared/middleware/requestContext.middleware';

const app = express();

app.set('trust proxy', true);

app.use(requestContextMiddleware);
app.use(httpLogger);
app.use(helmet());
app.use(
  cors({
    origin: env.api.corsOrigins.length === 0 ? true : env.api.corsOrigins,
    credentials: true,
  })
);
app.use(compression() as unknown as RequestHandler);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(apiVersionMiddleware);
app.use(systemRoutes);
app.use(`${env.api.prefix}/${env.api.version}/auth`, authRoutes);
app.use(`${env.api.prefix}/${env.api.version}/rider`, riderRoutes);
app.use(`${env.api.prefix}/${env.api.version}/operator`, operatorRoutes);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

export default app;
