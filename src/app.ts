import compression from "compression";
import cors from "cors";
import express from "express";
import type { RequestHandler } from "express";
import helmet from "helmet";

import { httpLogger } from "./apps/logger";
import { env } from "./apps/config/env";
import { apiVersionMiddleware } from "./shared/middleware/apiVersion.middleware";
import { errorHandlerMiddleware } from "./shared/middleware/errorHandler.middleware";
import { notFoundMiddleware } from "./shared/middleware/notFound.middleware";
import { requestContextMiddleware } from "./shared/middleware/requestContext.middleware";
import { systemRoutes } from "modules/system/system.route";
import { coreRoutes } from "modules/core/core.route";

const app = express();

app.set("trust proxy", true);

app.use(requestContextMiddleware);
app.use(httpLogger);
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigins.length === 0 ? true : env.corsOrigins,
    credentials: true
  })
);
app.use(compression() as unknown as RequestHandler);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(apiVersionMiddleware);
app.use(systemRoutes);
app.use(`${env.apiPrefix}/${env.apiVersion}`, coreRoutes);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

export default app;
