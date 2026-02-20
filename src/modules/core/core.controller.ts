import type { Request, Response } from "express";

import { buildCoreIndexPayload } from "./core.service";

export function getCoreIndex(_req: Request, res: Response): void {
  res.status(200).json(buildCoreIndexPayload());
}
