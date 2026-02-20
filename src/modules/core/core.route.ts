import { Router } from "express";

import { getCoreIndex } from "./core.controller";

export const coreRoutes = Router();

coreRoutes.get("/", getCoreIndex);
