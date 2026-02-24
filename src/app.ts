import compression from 'compression';
import cors from 'cors';
import type { RequestHandler } from 'express';
import express from 'express';
import helmet from 'helmet';

import { env } from './apps/env';
import { httpLogger } from './apps/logger';
import authRoutes from './modules/auth/auth.route';
import brandUserRoutes from './modules/brand-user/brand-user.route';
import brandRoutes from './modules/brand/brand.route';
import cityRoutes from './modules/city/city.route';
import customerRoutes from './modules/customer/customer.route';
import dispatchRequestRoutes from './modules/dispatch-request/dispatch-request.route';
import hubManagerRoutes from './modules/hub-manager/hub-manager.route';
import hubRoutes from './modules/hub/hub.route';
import invoiceRoutes from './modules/invoice/invoice.route';
import operatorRoutes from './modules/operator/operator.route';
import orderRoutes from './modules/order/order.route';
import pricingListRoutes from './modules/pricing-list/pricing-list.route';
import pricingTemplateRoutes from './modules/pricing-template/pricing-template.route';
import riderRoutes from './modules/rider/rider.route';
import riderExceptionReasonRoutes from './modules/rider-exception-reason/rider-exception-reason.route';
import storeExceptionReasonRoutes from './modules/store-exception-reason/store-exception-reason.route';
import storeUserRoutes from './modules/store-user/store-user.route';
import storeRoutes from './modules/store/store.route';
import { systemRoutes } from './modules/system/system.route';
import tripRoutes from './modules/trip/trip.route';
import zoneRoutes from './modules/zone/zone.route';
import { apiVersionMiddleware } from './shared/middleware/api-version.middleware';
import { errorHandlerMiddleware } from './shared/middleware/error-handler.middleware';
import { notFoundMiddleware } from './shared/middleware/not-found.middleware';
import { requestContextMiddleware } from './shared/middleware/request-context.middleware';

const app = express();

const apiPrefix = `${env.api.prefix}/${env.api.version}`;

app.set('trust proxy', true);
app.set('json replacer', (_key: string, value: unknown) =>
  typeof value === 'bigint' ? value.toString() : value
);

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

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/rider`, riderRoutes);
app.use(`${apiPrefix}/rider-exception-reason`, riderExceptionReasonRoutes);
app.use(`${apiPrefix}/operator`, operatorRoutes);
app.use(`${apiPrefix}/store-exception-reason`, storeExceptionReasonRoutes);
app.use(`${apiPrefix}/store-user`, storeUserRoutes);
app.use(`${apiPrefix}/store`, storeRoutes);
app.use(`${apiPrefix}/brand`, brandRoutes);
app.use(`${apiPrefix}/brand-user`, brandUserRoutes);
app.use(`${apiPrefix}/city`, cityRoutes);
app.use(`${apiPrefix}/zone`, zoneRoutes);
app.use(`${apiPrefix}/hub`, hubRoutes);
app.use(`${apiPrefix}/hub-manager`, hubManagerRoutes);
app.use(`${apiPrefix}/order`, orderRoutes);
app.use(`${apiPrefix}/pricing-template`, pricingTemplateRoutes);
app.use(`${apiPrefix}/pricing-list`, pricingListRoutes);
app.use(`${apiPrefix}/customer`, customerRoutes);
app.use(`${apiPrefix}/dispatch-requests`, dispatchRequestRoutes);
app.use(`${apiPrefix}/invoice`, invoiceRoutes);
app.use(`${apiPrefix}/trip`, tripRoutes);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

export default app;
