import { Router } from "express";

import { getHealth, getReady } from "./system.controller";

export const systemRoutes = Router();

systemRoutes.get("/health", getHealth);
systemRoutes.get("/ready", getReady);
