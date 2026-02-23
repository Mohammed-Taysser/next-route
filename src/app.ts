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
import cityRoutes from './modules/city/city.route';
import storeUserRoutes from './modules/store-user/store-user.route';
import brandUserRoutes from './modules/brand-user/brand-user.route';
import { systemRoutes } from './modules/system/system.route';
import { apiVersionMiddleware } from './shared/middleware/apiVersion.middleware';
import { errorHandlerMiddleware } from './shared/middleware/errorHandler.middleware';
import { notFoundMiddleware } from './shared/middleware/notFound.middleware';
import { requestContextMiddleware } from './shared/middleware/requestContext.middleware';
import hubManagerRoutes from './modules/hub-manager/hub-manager.route';
import hubRoutes from './modules/hub/hub.route';
import zoneRoutes from './modules/zone/zone.route';
import brandRoutes from './modules/brand/brand.route';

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
app.use(`${env.api.prefix}/${env.api.version}/store-user`, storeUserRoutes);
app.use(`${env.api.prefix}/${env.api.version}/brand`, brandRoutes);
app.use(`${env.api.prefix}/${env.api.version}/brand-user`, brandUserRoutes);
app.use(`${env.api.prefix}/${env.api.version}/city`, cityRoutes);
app.use(`${env.api.prefix}/${env.api.version}/zone`, zoneRoutes);
app.use(`${env.api.prefix}/${env.api.version}/hub`, hubRoutes);
app.use(`${env.api.prefix}/${env.api.version}/hub-manager`, hubManagerRoutes);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

export default app;
